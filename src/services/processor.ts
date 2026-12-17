import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'fs';
import { join, resolve } from 'path';

import type {
  AppConfig,
  DocsProcessResult,
  OutputKind,
  PrContext,
  PullRequestRef,
  WorkItemComment,
  WorkItemResponse,
} from '../types/index.ts';
import type { DocsContext } from './generator.ts';
import type { DiscoveredSkill } from './skill-loader.ts';

import * as sdk from '../sdk/azure-devops-client.ts';
import * as gen from './generator.ts';
import * as linker from './skill-linker.ts';
import * as classifier from './classifier.ts';
import { applyForceNew, detectForceNew, forcedNote, neutralizeMarker } from './force-new.ts';
import type { ForceNewSource } from './force-new.ts';
import * as snapshots from './pr-snapshot.ts';
import type { ClassifierContext, DocsClassification, ResolvedHome } from './classifier.ts';
import { discoverSkills } from './skill-loader.ts';
import { markdownToHtml, stripHtmlToText } from '../utils/html.ts';
import { resolveProduct } from '../config/products.ts';
import type { ProductInfo } from '../config/products.ts';

export interface ProcessorDeps {
  getWorkItem: (config: AppConfig, id: number) => Promise<WorkItemResponse>;
  getWorkItemComments: (config: AppConfig, id: number) => Promise<WorkItemComment[]>;
  parsePullRequestRefs: (workItem: WorkItemResponse) => PullRequestRef[];
  getPullRequestContext: (config: AppConfig, ref: PullRequestRef) => Promise<PrContext>;
  /** Fetches an unmerged PR's changed files at its head commit; other PRs pass through. */
  snapshotPullRequest: (config: AppConfig, itemId: number, pr: PrContext) => Promise<PrContext>;
  removeSnapshots: (config: AppConfig, itemId: number) => void;
  discoverSkills: (skillsRoot: string) => DiscoveredSkill[];
  createSkillJunctions: (targetRepoPath: string, skillsSourceDir: string) => string[];
  removeSkillJunctions: (created: string[]) => void;
  generateDocs: (
    config: AppConfig,
    context: DocsContext,
    onCost?: (usd: number) => void,
  ) => Promise<string>;
  classifyDocs: (
    config: AppConfig,
    context: ClassifierContext,
    onCost?: (usd: number) => void,
  ) => Promise<DocsClassification>;
  uploadAttachment: (
    config: AppConfig,
    fileName: string,
    content: string | Buffer,
  ) => Promise<{ id: string; url: string }>;
  linkAttachmentToWorkItem: (
    config: AppConfig,
    id: number,
    url: string,
    name: string,
    comment: string,
  ) => Promise<unknown>;
  addWorkItemComment: (config: AppConfig, id: number, html: string) => Promise<unknown>;
}

const defaultDeps: ProcessorDeps = {
  getWorkItem: sdk.getWorkItem,
  getWorkItemComments: sdk.getWorkItemComments,
  parsePullRequestRefs: sdk.parsePullRequestRefs,
  getPullRequestContext: sdk.getPullRequestContext,
  snapshotPullRequest: snapshots.snapshotPullRequest,
  removeSnapshots: snapshots.removeSnapshots,
  discoverSkills,
  createSkillJunctions: linker.createSkillJunctions,
  removeSkillJunctions: linker.removeSkillJunctions,
  generateDocs: gen.generateDocs,
  classifyDocs: classifier.classifyDocsChange,
  uploadAttachment: sdk.uploadAttachment,
  linkAttachmentToWorkItem: sdk.linkAttachmentToWorkItem,
  addWorkItemComment: sdk.addWorkItemComment,
};

function log(message: string): void {
  const ts = new Date().toISOString().replace('T', ' ').slice(0, 19);
  console.log(`[${ts}] ${message}`);
}

const COMMENT_BLOCK_RE =
  /<<<WORKITEM-COMMENT>>>\s*([\s\S]*?)\s*<<<END-WORKITEM-COMMENT>>>/;

const ARTICLE_BLOCK_RE = /<<<ARTICLE>>>\s*([\s\S]*?)\s*<<<END-ARTICLE>>>/;

const OUTPUT_KIND_BLOCK_RE =
  /<<<DOCS-OUTPUT-KIND>>>\s*([\s\S]*?)\s*<<<END-DOCS-OUTPUT-KIND>>>/;

export type { OutputKind } from '../types/index.ts';

export interface OutputClassification {
  kind: OutputKind;
  /** The existing article id an update targets (e.g. `CB-142`); only set for `update`. */
  target?: string;
}

/**
 * Read the agent's `<<<DOCS-OUTPUT-KIND>>>` marker, which tells the pipeline
 * whether it produced a new article, a delta update, or a changelog entry so the
 * deliverable can be named and framed accordingly. Defaults to `newfeature` when
 * the marker is absent — that is the historical always-new-article behavior, so
 * older agent output stays backward compatible.
 * The classifier phase is the naming authority; this marker is kept as a
 * consistency check on the drafter.
 */
export function extractOutputKind(agentMessage: string): OutputClassification {
  const block = OUTPUT_KIND_BLOCK_RE.exec(agentMessage)?.[1];
  if (!block) return { kind: 'newfeature' };
  const kind =
    (/kind:\s*(newfeature|update|changelog)/i.exec(block)?.[1]?.toLowerCase() as
      | OutputKind
      | undefined) ?? 'newfeature';
  const target = /target:\s*([A-Za-z][A-Za-z0-9]*-\d+)/i.exec(block)?.[1]?.toUpperCase();
  return kind === 'update' && target ? { kind, target } : { kind };
}

/** Typed deliverable filename so each attachment is self-identifying. */
export function deliverableFileName(itemId: number, c: OutputClassification): string {
  switch (c.kind) {
    case 'update':
      return c.target
        ? `workitem-${itemId}-update-${c.target}.md`
        : `workitem-${itemId}-update.md`;
    case 'changelog':
      return `workitem-${itemId}-changelog.md`;
    default:
      return `workitem-${itemId}-newfeature.md`;
  }
}

/** The HTML comment header line, framed to match the kind of deliverable. */
function commentHeader(c: OutputClassification, attachmentName: string): string {
  const name = escapeHtml(attachmentName);
  switch (c.kind) {
    case 'update':
      return `📄 <b>Documentation update${c.target ? ` for ${escapeHtml(c.target)}` : ''} attached:</b> ${name}`;
    case 'changelog':
      return `📄 <b>Changelog entry generated and attached:</b> ${name}`;
    default:
      return `📄 <b>Documentation article generated and attached:</b> ${name}`;
  }
}

/**
 * Where the deliverable is published. A task is a slice of the work on its
 * parent (a bug, a user story, ...), and the parent is where people look for
 * the documentation, so a task's deliverable goes on its parent. Any other
 * type, and a task without a parent, is published on the item itself — for
 * which this returns undefined.
 */
export function parentDeliveryTarget(workItem: WorkItemResponse, itemType: string): number | undefined {
  return itemType.trim().toLowerCase() === 'task' ? sdk.parseParentId(workItem) : undefined;
}

/** An HTML link to a work item, shown as `#<id>`. */
function workItemLink(config: AppConfig, id: number): string {
  const href = `${config.orgUrl}/${encodeURIComponent(config.project)}/_workitems/edit/${id}`;
  return `<a href="${escapeHtml(href)}">#${id}</a>`;
}

/** The short comment left on a task whose deliverable went to its parent. */
function pointerComment(config: AppConfig, kind: OutputKind, parentId: number): string {
  const noun =
    kind === 'update' ? 'Documentation update' : kind === 'changelog' ? 'Changelog entry' : 'Article';
  return `📄 <b>${noun} added to parent work item ${workItemLink(config, parentId)}.</b>`;
}

/**
 * Recover the article body the agent embeds between `<<<ARTICLE>>>` …
 * `<<<END-ARTICLE>>>` markers. The agent is required to Write the validated
 * article to the output path AND mirror it here as a safety copy; when it
 * drafts the article inline but skips the Write, this lets the pipeline still
 * attach + comment instead of failing closed. Returns null when no block is
 * present (genuinely no article produced).
 */
export function extractArticleBody(agentMessage: string): string | null {
  const match = ARTICLE_BLOCK_RE.exec(agentMessage);
  const body = match?.[1];
  return body === undefined ? null : body.trim();
}

/**
 * Strip the pipeline's coordination markers (`<<<ARTICLE>>>`,
 * `<<<DOCS-OUTPUT-KIND>>>`, `<<<WORKITEM-COMMENT>>>`) and their contents from an
 * agent message, leaving just the prose the agent wrote.
 */
function stripCoordinationBlocks(message: string): string {
  return message
    .replace(/<<<ARTICLE>>>[\s\S]*?<<<END-ARTICLE>>>/g, '')
    .replace(/<<<DOCS-OUTPUT-KIND>>>[\s\S]*?<<<END-DOCS-OUTPUT-KIND>>>/g, '')
    .replace(/<<<WORKITEM-COMMENT>>>[\s\S]*?<<<END-WORKITEM-COMMENT>>>/g, '')
    .replace(/<<<\/?[A-Z-]+>>>/g, '') // any stray unpaired markers
    .trim();
}

/**
 * Last-resort recovery: when the agent neither Wrote the output file NOR mirrored
 * it in an `<<<ARTICLE>>>` block, salvage the deliverable from its final message.
 * This is the failure mode delta-note (`update`) runs hit — the agent treats the
 * note as "edit instructions for a human" and emits it as its final message with
 * no Write and no markers. The classifier already decided the kind, so we key on
 * each deliverable's mandatory opening shape to avoid attaching stray chatter: an
 * `update` must open with the `# Update to <id>` scaffold; a `newfeature` with a
 * ```meta block or an H1. Returns null when no recognizable deliverable is
 * present, so a genuinely empty / bailed run still fails closed.
 */
export function recoverDeliverableFromMessage(
  agentMessage: string,
  kind: OutputKind,
): string | null {
  const body = stripCoordinationBlocks(agentMessage);
  if (!body) return null;
  if (kind === 'update') {
    const m = /^#\s+Update to\s.*/m.exec(body);
    return m ? body.slice(m.index).trim() : null;
  }
  if (kind === 'newfeature') {
    const meta = body.indexOf('```meta');
    if (meta >= 0) return body.slice(meta).trim();
    const h1 = /^#\s+\S/m.exec(body);
    return h1 ? body.slice(h1.index).trim() : null;
  }
  // changelog: short, no fixed heading shape — accept the stripped remainder.
  return body;
}

/**
 * A minimal, code-generated work-item comment for the rare run where the agent
 * produced the deliverable but omitted its `<<<WORKITEM-COMMENT>>>` block. Beats
 * `extractCommentBody`'s whole-message fallback, which would dump the entire
 * deliverable into the comment.
 */
function recoveryComment(kind: OutputKind): string {
  const noun =
    kind === 'update' ? 'delta note' : kind === 'changelog' ? 'changelog entry' : 'article';
  return (
    `The deliverable was recovered from the agent's final message — it did not emit ` +
    `the standard work-item-comment block, so this note was generated automatically. ` +
    `Review the attached ${noun} directly.`
  );
}

/**
 * The agent is told to wrap the human-facing comment in
 * `<<<WORKITEM-COMMENT>>>` … `<<<END-WORKITEM-COMMENT>>>` markers and keep its
 * validation report outside them. We post only what's between the markers, so a
 * verbose agent can't leak the full validator log into the work item. Falls
 * back to the whole message when the markers are absent.
 */
export function extractCommentBody(agentMessage: string): string {
  const match = COMMENT_BLOCK_RE.exec(agentMessage);
  return (match?.[1] ?? agentMessage).trim();
}

/**
 * Render the classifier's candidate articles as a Markdown addendum for the
 * work-item comment. Built in code (not by the agent) so the honesty note is
 * guaranteed present: for a new article, the human sees which existing
 * articles were considered; for an update, which runner-ups also relate.
 */
export function candidateNote(c: DocsClassification): string {
  if (c.candidates.length === 0) return '';
  const list = c.candidates
    .map((x) => {
      const path = classifier.renderArticlePath(x, c.docsFolder);
      return `- ${x.id}${path ? ` (\`${path}\`)` : ''}${x.reason ? ` — ${x.reason}` : ''}`;
    })
    .join('\n');
  return c.kind === 'newfeature'
    ? `\n\n**Possible existing homes** — a new article was written, but these articles may be candidates for updating instead:\n${list}`
    : `\n\n**Also relates to**\n${list}`;
}

/**
 * Flag a classifier decision whose two signals disagree: the target id puts the
 * update in one docs home, the target file is in another. Built in code (like
 * `candidateNote`) so the warning is guaranteed to reach the human who reads
 * the delta note, not just the container log.
 */
function targetHomeNote(
  c: DocsClassification,
  chosen: { docsFolder: string },
  mismatched: { docsFolder: string } | undefined,
): string {
  if (!mismatched) return '';
  return (
    `\n\n**Check the target article** — \`${c.target}\` places this update in ` +
    `\`${chosen.docsFolder}\`, but the file the classifier named ` +
    `(\`${c.targetFile}\`) is in \`${mismatched.docsFolder}\`. The article id decides, ` +
    `so the note was written against \`${chosen.docsFolder}\`; confirm that is the right article before applying it.`
  );
}

/**
 * Resolve which product a work item belongs to and everything that hangs off
 * that: the product's docs home(s) (the ONLY folders the agent may search for
 * existing/related articles, each with its article-id prefix), and its AL
 * source repo. Returns a `productIssue` message instead when any of the three
 * cannot be resolved — the watcher posts it to the work item once and keeps the
 * tag so the item retries after the work item (or .env) is fixed.
 *
 * Homes that are not on disk are dropped rather than failing the item, so a
 * multi-home product keeps working while one of its folders is mid-migration;
 * only a product with no home left is an issue. A dropped home is returned in
 * `missingHomes` — the classifier would otherwise file the deliverable in
 * whichever folder survived, with nothing in the record to explain it.
 */
export function resolveItemProduct(
  config: AppConfig,
  workItem: WorkItemResponse,
):
  | {
      product: ProductInfo;
      docsHomes: ResolvedHome[];
      missingHomes: ResolvedHome[];
      targetRepoPath: string;
    }
  | { productIssue: string } {
  const fieldValue = String(workItem.fields[config.productField] ?? '');
  const product = resolveProduct(fieldValue);
  if (!product) {
    return {
      productIssue:
        `docsWriter could not determine the product for this work item: ` +
        `${config.productField} is "${fieldValue || '(empty)'}", which does not map to a known Continia product. ` +
        `Move the work item into a product area (or correct the field) and it will be picked up on the next poll.`,
    };
  }
  const targetRepoPath = config.targetRepoPaths[product.repoKey];
  if (!targetRepoPath) {
    return {
      productIssue:
        `docsWriter resolved this work item to ${product.name} (${product.repoKey}), ` +
        `but no TARGET_REPO_PATH_${product.repoKey} is configured, so the AL source cannot be read. ` +
        `Configure it in the docsWriter .env and the item will be picked up on the next poll.`,
    };
  }
  const attempted = product.homes.map((home) => ({
    ...home,
    path: join(config.docsRepoPath, 'en-us', home.docsFolder),
  }));
  const docsHomes = attempted.filter((home) => existsSync(home.path));
  const missingHomes = attempted.filter((home) => !existsSync(home.path));
  if (docsHomes.length === 0) {
    return {
      productIssue:
        `docsWriter resolved this work item to ${product.name} (${product.repoKey}), ` +
        `but the docs folder was not found at ${attempted.map((h) => h.path).join(' or ')}. ` +
        `Check DOCS_REPO_PATH and the docs repo checkout; the item will be picked up on the next poll.`,
    };
  }
  return { product, docsHomes, missingHomes, targetRepoPath };
}

/**
 * `target` and `targetFile` are two signals for the same article. The id's
 * prefix decides the home (it is what names the deliverable), but when the file
 * plainly exists in one of the product's OTHER homes and not in the chosen one,
 * the two contradict each other — the drafter would be scoped to one folder and
 * handed a path into another. Returns that other home so the run can say so;
 * undefined when there is nothing to report (no target file, the file is where
 * it should be, or it is nowhere — a stale path is a different problem).
 */
export function targetFileHomeMismatch(
  classification: DocsClassification,
  docsHomes: ResolvedHome[],
  exists: (path: string) => boolean = existsSync,
): ResolvedHome | undefined {
  const file = classification.targetFile;
  if (!file) return undefined;
  const chosen = docsHomes.find((h) => h.docsFolder === classification.docsFolder);
  if (chosen && exists(join(chosen.path, file))) return undefined;
  return docsHomes.find(
    (h) => h.docsFolder !== classification.docsFolder && exists(join(h.path, file)),
  );
}

/**
 * The docs home the classifier decided on. The parser only ever returns a
 * `docsFolder` it was given, so a miss means the decision and the homes came
 * from different runs — fail loudly rather than drafting against a guess.
 */
function chosenHome(docsHomes: ResolvedHome[], classification: DocsClassification): ResolvedHome {
  const home = docsHomes.find((h) => h.docsFolder === classification.docsFolder);
  if (!home) {
    throw new Error(
      `Classifier chose docs home "${classification.docsFolder}", which is not one of ` +
        `${docsHomes.map((h) => h.docsFolder).join(', ')}`,
    );
  }
  return home;
}

export interface GatheredItem {
  workItem: WorkItemResponse;
  itemTitle: string;
  itemType: string;
  itemDescription: string;
  comments: string[];
  pullRequests: PrContext[];
  product: ProductInfo;
  docsHomes: ResolvedHome[];
  targetRepoPath: string;
  /** Set when the work item asks for a new article whatever the classifier decides. */
  forceNew?: ForceNewSource;
}

/**
 * Fetch the work item, resolve its product, and gather comments + linked PR
 * context — the shared front half of both classification and full processing.
 */
export async function gatherItemContext(
  config: AppConfig,
  itemId: number,
  deps: ProcessorDeps = defaultDeps,
): Promise<GatheredItem | { productIssue: string }> {
  const workItem = await deps.getWorkItem(config, itemId);
  const itemTitle = String(workItem.fields['System.Title'] ?? '');
  const itemType = String(workItem.fields['System.WorkItemType'] ?? '');
  const itemDescription = stripHtmlToText(
    String(workItem.fields['System.Description'] ?? ''),
  );
  log(`  #${itemId}: "${itemTitle}" (${itemType})`);

  const resolution = resolveItemProduct(config, workItem);
  if ('productIssue' in resolution) return resolution;
  const { product, docsHomes, missingHomes, targetRepoPath } = resolution;
  log(
    `  #${itemId}: Product: ${product.name} (${product.repoKey}) — docs scope: ` +
      docsHomes.map((h) => `${h.path} [${h.prefix}]`).join(', '),
  );
  if (missingHomes.length > 0) {
    // Not fatal, but the deliverable can only land in a home that is present —
    // if the right one is the missing one, the article goes to the wrong place.
    log(
      `  #${itemId}: WARNING — docs home(s) not found on disk and excluded from the search: ` +
        `${missingHomes.map((h) => `${h.path} [${h.prefix}]`).join(', ')}. ` +
        `Check DOCS_REPO_PATH and the docs repo checkout.`,
    );
  }

  const rawComments = await deps.getWorkItemComments(config, itemId);
  const comments = rawComments
    .map((c) => stripHtmlToText(String(c.text ?? '')))
    .filter((c) => c.length > 0);
  if (comments.length > 0) log(`  #${itemId}: ${comments.length} comment(s)`);

  const forceNew = detectForceNew(
    comments,
    String(workItem.fields['System.Tags'] ?? ''),
    config.writeDocsNewTag,
  );
  if (forceNew) {
    log(
      `  #${itemId}: New article forced by ${forceNew === 'tag' ? `the "${config.writeDocsNewTag}" tag` : 'a work-item comment'}`,
    );
  }

  const prRefs = deps.parsePullRequestRefs(workItem);
  const pullRequests: PrContext[] = [];
  for (const ref of prRefs) {
    let pr: PrContext;
    try {
      pr = await deps.getPullRequestContext(config, ref);
    } catch (err) {
      log(`  #${itemId}: Skipping PR #${ref.pullRequestId} — ${err instanceof Error ? err.message : String(err)}`);
      continue;
    }
    // Not best-effort: an unmerged PR without a snapshot would be documented
    // from whatever the local clone holds, so a failure here fails the item.
    pullRequests.push(await deps.snapshotPullRequest(config, itemId, pr));
  }
  if (pullRequests.length > 0) log(`  #${itemId}: ${pullRequests.length} linked PR(s)`);

  return {
    workItem,
    itemTitle,
    itemType,
    itemDescription,
    comments,
    pullRequests,
    product,
    docsHomes,
    targetRepoPath,
    ...(forceNew ? { forceNew } : {}),
  };
}

/**
 * Classification-only entry point (the `classify-item` CLI command): gather
 * the work item context and run just the classifier — no junctions, no
 * drafting, no ADO writes. Cheap enough to replay repeatedly when tuning the
 * classification rules against known work items.
 */
export async function classifyItem(
  config: AppConfig,
  itemId: number,
  deps: ProcessorDeps = defaultDeps,
): Promise<{ classification: DocsClassification } | { productIssue: string }> {
  try {
    return await classifyGatheredItem(config, itemId, deps);
  } finally {
    deps.removeSnapshots(config, itemId);
  }
}

async function classifyGatheredItem(
  config: AppConfig,
  itemId: number,
  deps: ProcessorDeps,
): Promise<{ classification: DocsClassification } | { productIssue: string }> {
  const gathered = await gatherItemContext(config, itemId, deps);
  if ('productIssue' in gathered) return gathered;
  const { itemTitle, itemType, itemDescription, comments, pullRequests, product, docsHomes, targetRepoPath, forceNew } = gathered;
  const decided = await deps.classifyDocs(
    { ...config, targetRepoPath },
    {
      itemId,
      itemTitle,
      itemType,
      itemDescription,
      comments,
      pullRequests,
      homes: docsHomes,
      productName: product.name,
    },
  );
  return { classification: applyForceNew(decided, forceNew) };
}

/** What one run spent, and the title and product the ledger line carries. */
interface RunTally {
  costUsd: number;
  title?: string;
  product?: string;
}

/**
 * Process one tagged work item. Every result carries the run's agent spend and
 * the item's title and product (once known), so the watcher can write the
 * ledger line for a failed run too.
 */
export async function processDocsItem(
  config: AppConfig,
  itemId: number,
  deps: ProcessorDeps = defaultDeps,
): Promise<DocsProcessResult> {
  const run: RunTally = { costUsd: 0 };
  const result = await runDocsItem(config, itemId, deps, run);
  const productName = result.productName ?? run.product;
  return {
    ...result,
    costUsd: Math.round(run.costUsd * 10_000) / 10_000,
    ...(run.title ? { title: run.title } : {}),
    ...(productName ? { productName } : {}),
  };
}

async function runDocsItem(
  config: AppConfig,
  itemId: number,
  deps: ProcessorDeps,
  run: RunTally,
): Promise<DocsProcessResult> {
  log(`Processing work item #${itemId}...`);
  const onCost = (usd: number) => {
    run.costUsd += usd;
  };

  try {
    const gathered = await gatherItemContext(config, itemId, deps);
    if ('productIssue' in gathered) {
      log(`  #${itemId}: Product unresolved — ${gathered.productIssue}`);
      return {
        itemId,
        documented: false,
        error: gathered.productIssue,
        productIssue: gathered.productIssue,
      };
    }
    const { itemTitle, itemType, itemDescription, comments, pullRequests, product, docsHomes, targetRepoPath, forceNew } = gathered;
    const parentId = parentDeliveryTarget(gathered.workItem, itemType);
    run.title = itemTitle;
    run.product = product.name;
    const effectiveConfig: AppConfig = { ...config, targetRepoPath };

    // Non-optional classifier phase: decide new-vs-update-vs-changelog BEFORE
    // any drafting tokens are spent. A classifier failure fails the item
    // (tag kept → retried later); we never draft on a guessed kind.
    log(`  #${itemId}: Classifying (new article vs update vs changelog)...`);
    const decided = await deps.classifyDocs(effectiveConfig, {
      itemId,
      itemTitle,
      itemType,
      itemDescription,
      comments,
      pullRequests,
      homes: docsHomes,
      productName: product.name,
    }, onCost);
    // A human override on top of the classifier: its decision becomes a new
    // article, and what it had decided is kept for the log and the comment.
    const classification = applyForceNew(decided, forceNew);
    if (classification.forced) {
      log(
        `  #${itemId}: Classifier decided ${classification.forced.from}` +
          `${classification.forced.target ? ` → ${classification.forced.target}` : ''}; ` +
          `overridden to newfeature (forced by ${classification.forced.by})`,
      );
    }
    const home = chosenHome(docsHomes, classification);
    const mismatchedHome = targetFileHomeMismatch(classification, docsHomes);
    if (mismatchedHome) {
      log(
        `  #${itemId}: WARNING — target ${classification.target} puts this update in ` +
          `${home.docsFolder}, but its targetFile "${classification.targetFile}" exists in ` +
          `${mismatchedHome.docsFolder} instead. The id decides; flagged on the work item.`,
      );
    }
    log(
      `  #${itemId}: Classifier: ${classification.kind}` +
        `${docsHomes.length > 1 ? ` in ${home.docsFolder}` : ''}` +
        `${classification.target ? ` → ${classification.target}` : ''}` +
        `${classification.candidates.length ? ` | candidates: ${classification.candidates.map((c) => c.id).join(', ')}` : ''}` +
        `${classification.reasoning ? `\n  #${itemId}: Classifier reasoning: ${classification.reasoning}` : ''}`,
    );

    // Skills (for the prompt listing) + junction them into the source repo
    const discovered = deps.discoverSkills(resolve(config.skillsSourceDir));
    if (discovered.length > 0) {
      log(`  #${itemId}: ${discovered.length} docs skill(s): ${discovered.map((s) => s.name).join(', ')}`);
    }

    const outputDir = resolve(config.outputDir);
    mkdirSync(outputDir, { recursive: true });
    const fileName = `workitem-${itemId}-docs.md`;
    const outputPath = join(outputDir, fileName);

    const context: DocsContext = {
      itemId,
      itemTitle,
      itemType,
      itemDescription,
      comments,
      pullRequests,
      discoveredSkills: discovered,
      outputPath,
      docsRepoPath: home.path,
      productName: product.name,
      idPrefix: home.prefix,
      classification,
    };

    let summary: string;
    const created = deps.createSkillJunctions(effectiveConfig.targetRepoPath, config.skillsSourceDir);
    log(`  #${itemId}: Linked ${created.length} skill junction(s) into source repo`);
    try {
      log(`  #${itemId}: Generating documentation article...`);
      summary = await deps.generateDocs(effectiveConfig, context, onCost);
    } finally {
      deps.removeSkillJunctions(created);
      log(`  #${itemId}: Removed skill junction(s)`);
    }

    // Set when the deliverable had to be salvaged from the agent's raw final
    // message (no file, no <<<ARTICLE>>> fence). In that mode the whole message
    // IS the deliverable, so the work-item comment is synthesized rather than
    // extracted — otherwise the entire note would be dumped into the comment.
    let recoveredFromMessage = false;
    if (!existsSync(outputPath)) {
      // The agent finished without writing the deliverable to the expected path.
      // Recover it — first from the required <<<ARTICLE>>> safety copy, then, when
      // even that marker is missing (the delta-note failure mode: the agent emits
      // the note as its final message with no Write and no markers), from the raw
      // final message keyed on the classifier's decided kind. Either way the
      // costly agent run is not lost to the terminal.
      const fromFence = extractArticleBody(summary);
      const recovered = fromFence ?? recoverDeliverableFromMessage(summary, classification.kind);
      if (recovered) {
        recoveredFromMessage = !fromFence;
        writeFileSync(outputPath, recovered.endsWith('\n') ? recovered : `${recovered}\n`);
        log(
          `  #${itemId}: Agent did not Write the deliverable; recovered it from the ` +
            `${fromFence ? '<<<ARTICLE>>> block' : 'final message (markers missing)'} ` +
            `(${recovered.length} chars) → ${outputPath}`,
        );
      } else {
        // No file, no <<<ARTICLE>>> block, and nothing that looks like a
        // deliverable in the message. Log it — it reveals whether the agent
        // drafted elsewhere or bailed — so the failure is diagnosable.
        const trimmed = summary.trim();
        log(`  #${itemId}: No deliverable at ${outputPath}, no <<<ARTICLE>>> block, and no recognizable deliverable in the final message (${trimmed.length} chars):`);
        log(trimmed.length > 8000 ? `${trimmed.slice(0, 8000)}\n…(truncated)` : trimmed || '(empty)');
        return {
          itemId,
          documented: false,
          error: `Agent did not produce a deliverable at ${outputPath}`,
        };
      }
    }

    // The agent writes to a fixed path; rename it to a self-identifying
    // deliverable name (new article / delta update / changelog) so the
    // on-disk file, the attachment, and articlePath all carry the kind.
    // The classifier's decision names the deliverable; the drafter's marker is
    // only a consistency check (it may not override the upstream decision).
    const drafterView = extractOutputKind(summary);
    if (
      drafterView.kind !== classification.kind ||
      (classification.kind === 'update' && drafterView.target !== classification.target)
    ) {
      log(
        `  #${itemId}: WARNING — drafter marker (${drafterView.kind}${drafterView.target ? ` ${drafterView.target}` : ''}) ` +
          `disagrees with classifier (${classification.kind}${classification.target ? ` ${classification.target}` : ''}); classifier wins.`,
      );
    }
    const deliverableName = deliverableFileName(itemId, {
      kind: classification.kind,
      target: classification.target,
    });
    const deliverablePath = join(outputDir, deliverableName);
    if (deliverablePath !== outputPath) {
      renameSync(outputPath, deliverablePath);
    }
    log(
      `  #${itemId}: Classified as ${classification.kind}` +
        `${classification.target ? ` (${classification.target})` : ''} → ${deliverableName}`,
    );

    // In the message-recovery path the whole message is the deliverable, so
    // extractCommentBody would post the entire note as the comment. Synthesize a
    // short note there instead; otherwise extract the agent's comment block.
    // Agent-written parts (the comment block, candidate reasons) may quote a
    // user's marker comment; neutralise it so docsWriter's own comment can
    // never force a later run.
    const commentBody = neutralizeMarker(
      (recoveredFromMessage ? recoveryComment(classification.kind) : extractCommentBody(summary)) +
        forcedNote(classification, config.writeDocsNewTag) +
        candidateNote(classification) +
        targetHomeNote(classification, home, mismatchedHome),
    );

    if (config.dryRun) {
      const summaryPath = join(outputDir, `workitem-${itemId}-summary.md`);
      writeFileSync(summaryPath, commentBody.endsWith('\n') ? commentBody : `${commentBody}\n`);
      log(`  #${itemId}: [DRY RUN] Output   → ${deliverablePath}`);
      log(`  #${itemId}: [DRY RUN] Summary  → ${summaryPath}`);
      log(
        `  #${itemId}: [DRY RUN] Skipping ADO writes` +
          `${parentId ? ` (would deliver to parent #${parentId})` : ''}`,
      );
      return { itemId, documented: true, articlePath: deliverablePath, summaryPath, productName: product.name };
    }

    // Attach the deliverable, then comment — on the parent for a task that has
    // one, on the item itself otherwise.
    const targetId = parentId ?? itemId;
    const onParent = parentId ? ` on parent #${parentId}` : '';
    const content = readFileSync(deliverablePath, 'utf-8');
    const attachmentName = deliverableName;
    const uploaded = await deps.uploadAttachment(config, attachmentName, content);
    await deps.linkAttachmentToWorkItem(
      config,
      targetId,
      uploaded.url,
      attachmentName,
      `Generated documentation (${classification.kind})` +
        `${parentId ? ` from task #${itemId}` : ''}`,
    );
    log(`  #${itemId}: Attached ${attachmentName}${onParent}`);

    // ADO comments render as HTML, not Markdown, so the agent's Markdown
    // summary must be converted — otherwise `##`, `**bold**` and ``` fences
    // show up literally.
    const source = parentId ? `<br/>Written from task ${workItemLink(config, itemId)}.` : '';
    const comment = `${commentHeader(classification, attachmentName)}${source}${markdownToHtml(commentBody)}`;
    await deps.addWorkItemComment(config, targetId, comment);
    log(`  #${itemId}: Posted confirmation comment${onParent}`);

    // The deliverable is published by now; a failure of the pointer back on
    // the task must not fail the item, or the retry would attach it again.
    if (parentId) {
      try {
        await deps.addWorkItemComment(config, itemId, pointerComment(config, classification.kind, parentId));
        log(`  #${itemId}: Posted pointer comment to parent #${parentId}`);
      } catch (err) {
        log(`  #${itemId}: Warning — failed to post the pointer comment: ${err instanceof Error ? err.message : String(err)}`);
      }
    }

    return {
      itemId,
      documented: true,
      articlePath: deliverablePath,
      productName: product.name,
      ...(parentId ? { deliveredToId: parentId } : {}),
    };
  } catch (err) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    log(`  #${itemId}: Error — ${errorMsg}`);
    return { itemId, documented: false, error: errorMsg };
  } finally {
    deps.removeSnapshots(config, itemId);
  }
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}
