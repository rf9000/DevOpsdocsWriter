/** Application configuration loaded from environment variables. */
export interface AppConfig {
  org: string;
  orgUrl: string;
  project: string;
  pat: string;
  /**
   * AL source repo for the item currently being processed (cwd for the agent).
   * Loaded as a fallback default; the processor overrides it per work item with
   * the entry from `targetRepoPaths` for the resolved product.
   */
  targetRepoPath: string;
  /**
   * Per-product AL source repos, keyed by the product's repo key (from
   * `TARGET_REPO_PATH_<REPOKEY>` env vars). The repo key equals the article-id
   * prefix for every product with a docs folder of its own; Continia Delivery
   * Network, which borrows the DC and DO folders, uses `CDN`.
   */
  targetRepoPaths: Record<string, string>;
  /** Work item field that identifies the product (default `System.AreaPath`). */
  productField: string;
  /** Local path to the continia.docs.articles repo (read for sibling tone, toc, article-id lookups). */
  docsRepoPath: string;
  /** Directory the agent writes the finished article into and docsWriter reads to attach. */
  outputDir: string;
  /** Directory holding docsWriter's own docs-writing skills, junction-linked into the source repo. */
  skillsSourceDir: string;
  /** Tag that marks a work item for documentation. */
  writeDocsTag: string;
  /** Tag added once an article has been attached, so documented items are visible in ADO. */
  docsWrittenTag: string;
  /** Tag that marks a work item for documentation AND forces a new article, whatever the classifier decides. */
  writeDocsNewTag: string;
  pollIntervalMinutes: number;
  maxDocsPerDay: number;
  claudeModel: string;
  /** Maximum agent turns before the SDK aborts with error_max_turns. */
  maxTurns: number;
  promptPath: string;
  stateDir: string;
  /** JSONL ledger, one line per finished run (default: <STATE_DIR>/cost-ledger.jsonl). */
  costLogPath: string;
  dryRun: boolean;
}

/** A relation (link) on a work item — present when fetched with $expand=all. */
export interface WorkItemRelation {
  rel: string;
  url: string;
  attributes?: Record<string, unknown>;
}

/** Response shape when fetching a single work item. */
export interface WorkItemResponse {
  id: number;
  fields: Record<string, unknown>;
  rev: number;
  url: string;
  relations?: WorkItemRelation[];
}

/** A single comment on a work item. */
export interface WorkItemComment {
  id: number;
  text: string;
  createdBy?: { displayName?: string };
  createdDate?: string;
}

/** Reference to a pull request linked to a work item (parsed from an ArtifactLink). */
export interface PullRequestRef {
  projectId: string;
  repoId: string;
  pullRequestId: number;
}

/** Pull request details + changed files gathered to inform the docs. */
export interface PrContext {
  pullRequestId: number;
  title: string;
  description: string;
  status: string;
  sourceRefName: string;
  targetRefName: string;
  /** Every path the PR touches, deleted files included. */
  changedFiles: string[];
  /** Repository the PR lives in; needed to read its files over REST. */
  repoId?: string;
  /** Head commit of the PR's latest iteration; empty when it could not be determined. */
  headCommitId?: string;
  /** The subset of `changedFiles` the PR deletes. */
  deletedFiles?: string[];
  /** Set for an unmerged PR once its changed files were fetched at the head commit. */
  snapshot?: PrSnapshot;
}

/**
 * The changed files of an unmerged pull request, fetched at its head commit
 * and written to disk for the agent. The AL repo holds merged code only, so
 * without this the agent would read whatever a local checkout happens to hold.
 */
export interface PrSnapshot {
  commitId: string;
  /** Absolute directory; each file sits under it at its repo-relative path. */
  dir: string;
  /** Repo-relative paths of the files written to `dir`. */
  files: string[];
  /** Repo-relative paths of source files the PR deletes. */
  deletedFiles: string[];
}

/** Persisted state tracking which items have already been documented + daily cap. */
export interface ProcessedState {
  processedItemIds: number[];
  /** When each item last got a drafted article (ISO), by work item id. Read by the monitor dashboard. */
  processedAt: Record<string, string>;
  /** Product (solution) of each drafted item, by work item id. Read by the monitor dashboard. */
  processedProduct: Record<string, string>;
  /** Items already given a "could not resolve product" comment, so it is posted only once. */
  productCommentedItemIds: number[];
  lastRunAt: string;
  dailyDocsCount: number;
  dailyCountDate: string;
  /** Consecutive-failure records by work item id, used to back off retries. */
  failedItems: Record<string, FailureRecord>;
}

/** Consecutive processing failures of one work item; cleared on success. */
export interface FailureRecord {
  count: number;
  lastError: string;
  /** ISO timestamp of the most recent failure. */
  lastFailedAt: string;
}

/** Result summary after processing a single item. */
export interface DocsProcessResult {
  itemId: number;
  documented: boolean;
  /** Path to the generated article file (when documented). */
  articlePath?: string;
  /** Product (solution) the work item resolved to, e.g. "Continia Banking" (once resolved). */
  productName?: string;
  /**
   * The parent work item the deliverable was attached to instead, when the
   * processed item is a task with a parent. The watcher puts the docs-written
   * tag there; the trigger tags still come off the processed item.
   */
  deliveredToId?: number;
  /** Path to the agent summary file (written on dry runs instead of logging it). */
  summaryPath?: string;
  error?: string;
  /**
   * Human-readable explanation when the item was skipped because its product
   * could not be resolved (unmapped area path, missing TARGET_REPO_PATH_<PREFIX>,
   * or missing docs folder). The watcher posts it as a one-time work-item comment.
   */
  productIssue?: string;
  /** The work item's System.Title, when it was fetched before the run ended. */
  title?: string;
  /** USD the Agent SDK reported across the classifier and drafting runs. */
  costUsd?: number;
}

/**
 * One line of the cost ledger, the same format the sibling DevOps agents write,
 * so the dashboard reads every agent's history with one parser.
 */
export interface LedgerRecord {
  /** ISO timestamp of when the run finished. */
  at: string;
  workItemId: number;
  outcome: 'completed' | 'failed' | 'skipped';
  /** USD spent by this run; 0 when no agent ran. */
  costUsd: number;
  title?: string;
  /** Product (solution) the work item resolved to. */
  product?: string;
  /** Why the item was skipped. */
  reason?: string;
  /** The error of a failed run. */
  error?: string;
  /** Who tagged the item: a lowercased email, or "unknown". */
  triggeredBy?: string;
}

/** An Azure DevOps identity. */
export interface IdentityRef {
  id?: string;
  displayName?: string;
  uniqueName?: string;
}

/**
 * One revision from `/workItems/{id}/updates`. `fields` maps a field reference
 * name to its old/new value for that revision.
 */
export interface WorkItemUpdate {
  id?: number;
  revisedBy?: IdentityRef;
  revisedDate?: string;
  fields?: Record<string, { oldValue?: unknown; newValue?: unknown }>;
}

/** The three kinds of deliverable the pipeline can produce (see code-to-docs.md §6). */
export type OutputKind = 'newfeature' | 'update' | 'changelog';
