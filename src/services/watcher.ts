import type { AppConfig, DocsProcessResult, FailureRecord, LedgerRecord } from '../types/index.ts';
import { StateStore } from '../state/state-store.ts';
import { appendCostRecord } from '../state/cost-ledger.ts';
import * as sdk from '../sdk/azure-devops-client.ts';
import * as proc from './processor.ts';
import { lookupTriggeredBy } from '../utils/triggered-by.ts';

export interface WatcherDeps {
  queryTaggedWorkItems: (config: AppConfig, tag: string) => Promise<number[]>;
  processDocsItem: (config: AppConfig, itemId: number) => Promise<DocsProcessResult>;
  removeTagFromWorkItem: (
    config: AppConfig,
    workItemId: number,
    tag: string,
  ) => Promise<void>;
  addTagToWorkItem: (
    config: AppConfig,
    workItemId: number,
    tag: string,
  ) => Promise<void>;
  addWorkItemComment: (
    config: AppConfig,
    workItemId: number,
    html: string,
  ) => Promise<unknown>;
  getWorkItemUpdates: typeof sdk.getWorkItemUpdates;
  /** Append one line to the cost ledger, the full processed history. */
  recordLedger: (config: AppConfig, record: LedgerRecord) => void;
  /** Clock for the failure backoff; injectable for tests. */
  now?: () => Date;
}

const defaultDeps: WatcherDeps = {
  queryTaggedWorkItems: sdk.queryTaggedWorkItems,
  processDocsItem: proc.processDocsItem,
  removeTagFromWorkItem: sdk.removeTagFromWorkItem,
  addTagToWorkItem: sdk.addTagToWorkItem,
  addWorkItemComment: sdk.addWorkItemComment,
  getWorkItemUpdates: sdk.getWorkItemUpdates,
  recordLedger: (config, record) => appendCostRecord(config.costLogPath, record),
};

/** Consecutive failures an item may have before its retries are paused. */
const FAILURES_BEFORE_PAUSE = 3;
const HOUR_MS = 60 * 60 * 1000;

/**
 * When a failing item may be retried, or null to retry on the next poll.
 *
 * Every attempt can spend real money (the classifier agent runs before most
 * failure points), so a persistent failure — a broken mount, a permission
 * error — must not be retried every poll. After the third failure in a row the
 * item pauses for 1h, then 4h, then 24h per further failure. That still
 * recovers on its own once the cause is fixed.
 */
export function retryAfter(record: FailureRecord): Date | null {
  if (record.count < FAILURES_BEFORE_PAUSE) return null;
  const hours = record.count === 3 ? 1 : record.count === 4 ? 4 : 24;
  return new Date(Date.parse(record.lastFailedAt) + hours * HOUR_MS);
}

function formatTime(d: Date): string {
  return d.toISOString().replace('T', ' ').slice(0, 16);
}

function log(message: string): void {
  const ts = new Date().toISOString().replace('T', ' ').slice(0, 19);
  console.log(`[${ts}] ${message}`);
}

export async function runPollCycle(
  config: AppConfig,
  stateStore: StateStore,
  deps: WatcherDeps = defaultDeps,
): Promise<{ documented: number; skipped: number; errors: number }> {
  // Two trigger tags: the ordinary one, and the one that also forces a new
  // article (the processor reads that wish off the work item itself). An item
  // may carry either or both; it is processed once.
  const triggerTags = [config.writeDocsTag, config.writeDocsNewTag];
  log(`Polling for work items tagged ${triggerTags.map((t) => `"${t}"`).join(' or ')}...`);
  const found = new Set<number>();
  for (const tag of triggerTags) {
    for (const id of await deps.queryTaggedWorkItems(config, tag)) found.add(id);
  }
  const itemIds = [...found];
  log(`Found ${itemIds.length} tagged work item(s)`);

  const now = deps.now ?? (() => new Date());

  // An item that lost its tag starts from a clean slate if it is re-tagged —
  // removing and re-adding the tag is the manual "retry now".
  stateStore.pruneFailures(itemIds);

  let documented = 0;
  let skipped = 0;
  let errors = 0;

  const recordFailure = (itemId: number, error: string) => {
    const record = stateStore.recordFailure(itemId, error, now());
    const until = retryAfter(record);
    if (until && record.count === FAILURES_BEFORE_PAUSE) {
      log(`#${itemId}: Failed ${record.count} times in a row — pausing retries until ${formatTime(until)}`);
    }
  };

  // One ledger line per finished run. Best-effort: a ledger write must never
  // fail the item. Dry runs write nothing, as with every other side effect.
  const recordLedger = (
    itemId: number,
    outcome: LedgerRecord['outcome'],
    result: DocsProcessResult | undefined,
    detail: { reason?: string; error?: string } = {},
    triggeredBy?: string,
  ) => {
    if (config.dryRun) return;
    try {
      deps.recordLedger(config, {
        at: now().toISOString(),
        workItemId: itemId,
        outcome,
        costUsd: result?.costUsd ?? 0,
        ...(result?.title ? { title: result.title } : {}),
        ...(result?.productName ? { product: result.productName } : {}),
        ...detail,
        ...(triggeredBy ? { triggeredBy } : {}),
      });
    } catch (err) {
      log(`#${itemId}: Warning — failed to write the cost ledger: ${err instanceof Error ? err.message : String(err)}`);
    }
  };

  for (const [index, itemId] of itemIds.entries()) {
    if (!stateStore.canGenerateToday(config.maxDocsPerDay)) {
      log(`Daily limit reached (${config.maxDocsPerDay}). Skipping remaining items.`);
      skipped += itemIds.length - index;
      break;
    }

    const failure = stateStore.getFailure(itemId);
    const until = failure && retryAfter(failure);
    if (failure && until && now() < until) {
      log(
        `#${itemId}: Skipped — failed ${failure.count} time(s), next retry after ${formatTime(until)} — last error: ${failure.lastError}`,
      );
      skipped++;
      continue;
    }

    // Who tagged the item. Never throws; a dry run writes no ledger, so skip it.
    const triggeredBy = config.dryRun
      ? undefined
      : await lookupTriggeredBy(
          () => deps.getWorkItemUpdates(config, itemId),
          triggerTags,
          (msg) => log(`#${itemId}: Warning — ${msg}`),
        );

    try {
      const result = await deps.processDocsItem(config, itemId);
      if (result.documented) {
        stateStore.clearFailure(itemId);
        stateStore.markProcessed(itemId, now(), result.productName);
        stateStore.incrementDailyCount();
        recordLedger(itemId, 'completed', result, {}, triggeredBy);
        documented++;

        // Remove BOTH trigger tags so the item is not picked up again (skipped
        // in dry-run) — not just the one it was found with: the processor reads
        // the tags fresh, so a tag added after this poll may already have been
        // honoured, and leaving it would run the item a second time. Removing
        // an absent tag is a no-op. Each on its own: one failed removal must
        // not keep the other tag on the item.
        if (!config.dryRun) {
          for (const tag of triggerTags) {
            try {
              await deps.removeTagFromWorkItem(config, itemId, tag);
              log(`#${itemId}: Removed "${tag}" tag`);
            } catch (tagErr) {
              log(`#${itemId}: Warning — failed to remove "${tag}" tag: ${tagErr}`);
            }
          }

          // Mark the item as documented so it is visible in the ADO overview
          // (idempotent — keeps an existing tag if the item was reopened). A
          // task's article is delivered on its parent, so the tag goes there.
          const taggedId = result.deliveredToId ?? itemId;
          try {
            await deps.addTagToWorkItem(config, taggedId, config.docsWrittenTag);
            log(
              `#${itemId}: Added "${config.docsWrittenTag}" tag` +
                `${taggedId !== itemId ? ` to parent #${taggedId}` : ''}`,
            );
          } catch (tagErr) {
            log(`#${itemId}: Warning — failed to add tag: ${tagErr}`);
          }
        }
      } else {
        log(`#${itemId}: Documentation failed — ${result.error ?? 'unknown reason'}`);
        errors++;

        // Product-resolution failures happen before any agent runs, so they
        // cost nothing; they keep retrying every poll so a fixed work item is
        // picked up at once.
        if (!result.productIssue) {
          recordFailure(itemId, result.error ?? 'unknown reason');
          recordLedger(itemId, 'failed', result, { error: result.error ?? 'unknown reason' }, triggeredBy);
        }

        // Product could not be resolved: tell the work item why, exactly once.
        // The write-docs tag stays on, so fixing the work item (or .env)
        // auto-retries it on a later poll without re-tagging.
        if (result.productIssue && !stateStore.hasProductComment(itemId)) {
          if (!config.dryRun) {
            try {
              await deps.addWorkItemComment(
                config,
                itemId,
                `⚠️ <b>docsWriter could not process this item.</b><br/>${escapeHtml(result.productIssue)}`,
              );
              stateStore.markProductCommented(itemId);
              // Logged once, with the comment: the item retries every poll.
              recordLedger(itemId, 'skipped', result, { reason: result.productIssue }, triggeredBy);
              log(`#${itemId}: Posted product-resolution comment (once)`);
            } catch (commentErr) {
              log(`#${itemId}: Warning — failed to post product-resolution comment: ${commentErr}`);
            }
          } else {
            log(`#${itemId}: [DRY RUN] Would post product-resolution comment`);
          }
        }
      }
    } catch (err) {
      log(`#${itemId}: Fatal error — ${err}`);
      errors++;
      recordFailure(itemId, String(err));
      recordLedger(itemId, 'failed', undefined, { error: String(err) }, triggeredBy);
    }
  }

  stateStore.save();
  return { documented, skipped, errors };
}

function escapeHtml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function sleep(ms: number, signal: { aborted: boolean }): Promise<void> {
  return new Promise((resolve) => {
    const checkInterval = 1000;
    let elapsed = 0;
    const timer = setInterval(() => {
      elapsed += checkInterval;
      if (signal.aborted || elapsed >= ms) {
        clearInterval(timer);
        resolve();
      }
    }, checkInterval);
  });
}

export async function startWatcher(config: AppConfig): Promise<void> {
  const stateStore = new StateStore(config.stateDir);
  const signal = { aborted: false };

  const shutdown = () => {
    log('Shutting down...');
    signal.aborted = true;
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);

  log(`Starting docsWriter — polling every ${config.pollIntervalMinutes} minutes`);
  log(`Watching tag: "${config.writeDocsTag}"`);
  log(`Watching tag: "${config.writeDocsNewTag}" (forces a new article)`);
  log(`Product field: ${config.productField}`);
  for (const [repoKey, repo] of Object.entries(config.targetRepoPaths)) {
    log(`Source repo [${repoKey}]: ${repo}`);
  }
  log(`Max ${config.maxDocsPerDay} articles per day`);

  while (!signal.aborted) {
    try {
      const result = await runPollCycle(config, stateStore);
      log(`Cycle complete: ${result.documented} documented, ${result.skipped} skipped, ${result.errors} errors`);
    } catch (err) {
      log(`Cycle failed: ${err}`);
    }

    if (!signal.aborted) {
      log(`Sleeping ${config.pollIntervalMinutes} minutes...`);
      await sleep(config.pollIntervalMinutes * 60 * 1000, signal);
    }
  }

  log('Watcher stopped');
}
