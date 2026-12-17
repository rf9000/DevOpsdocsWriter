import { describe, test, expect, mock, beforeEach, afterEach } from 'bun:test';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync, existsSync, readFileSync } from 'fs';
import { join } from 'path';
import { tmpdir } from 'os';
import type { AppConfig, PrContext } from '../../src/types/index.ts';
import {
  processDocsItem,
  classifyItem,
  gatherItemContext,
  extractCommentBody,
  extractArticleBody,
  recoverDeliverableFromMessage,
  extractOutputKind,
  deliverableFileName,
  candidateNote,
  resolveItemProduct,
  targetFileHomeMismatch,
} from '../../src/services/processor.ts';
import type { ProcessorDeps } from '../../src/services/processor.ts';
import type { DocsContext } from '../../src/services/generator.ts';
import type { ClassifierContext, ResolvedHome } from '../../src/services/classifier.ts';
import { mockConfig, mockWorkItem } from '../helpers.ts';
import { detectForceNew } from '../../src/services/force-new.ts';
import { stripHtmlToText } from '../../src/utils/html.ts';

let outDir: string;
let docsDir: string;

/** mockConfig wired to the per-test temp dirs (real docs folder so product resolution passes). */
function cfg(overrides: Partial<AppConfig> = {}): AppConfig {
  return mockConfig({ outputDir: outDir, docsRepoPath: docsDir, ...overrides });
}

function makeDeps(overrides: Partial<ProcessorDeps> = {}): ProcessorDeps {
  return {
    getWorkItem: mock(() => Promise.resolve(mockWorkItem())),
    getWorkItemComments: mock(() => Promise.resolve([])),
    parsePullRequestRefs: mock(() => []),
    getPullRequestContext: mock(() =>
      Promise.reject(new Error('should not be called')),
    ),
    snapshotPullRequest: mock((_cfg: AppConfig, _id: number, pr: PrContext) => Promise.resolve(pr)),
    removeSnapshots: mock(() => {}),
    discoverSkills: mock(() => []),
    createSkillJunctions: mock(() => ['link-a']),
    removeSkillJunctions: mock(() => {}),
    // default: agent writes the article to the requested path
    generateDocs: mock((_cfg, ctx: DocsContext) => {
      writeFileSync(ctx.outputPath, '# Article\n');
      return Promise.resolve('VALIDATOR: PASS — documents the feature.');
    }),
    uploadAttachment: mock(() =>
      Promise.resolve({ id: 'a1', url: 'https://example.com/a1' }),
    ),
    linkAttachmentToWorkItem: mock(() => Promise.resolve({})),
    addWorkItemComment: mock(() => Promise.resolve({})),
    classifyDocs: mock(() =>
      Promise.resolve({
        kind: 'newfeature' as const,
        docsFolder: 'continia-banking',
        idPrefix: 'CB',
        candidates: [],
        reasoning: 'test default',
      }),
    ),
    ...overrides,
  };
}

describe('processDocsItem', () => {
  beforeEach(() => {
    outDir = mkdtempSync(join(tmpdir(), 'proc-out-'));
    docsDir = mkdtempSync(join(tmpdir(), 'proc-docs-'));
    mkdirSync(join(docsDir, 'en-us', 'continia-banking'), { recursive: true });
  });
  afterEach(() => {
    rmSync(outDir, { recursive: true, force: true });
    rmSync(docsDir, { recursive: true, force: true });
  });

  test('full flow: generates, attaches, links and comments; junctions cleaned up', async () => {
    const config = cfg();
    const deps = makeDeps();

    const result = await processDocsItem(config, 42, deps);

    expect(result.documented).toBe(true);
    // Default classifier mock → new-feature article.
    expect(result.articlePath).toContain('workitem-42-newfeature.md');
    expect(deps.createSkillJunctions).toHaveBeenCalledTimes(1);
    expect(deps.removeSkillJunctions).toHaveBeenCalledTimes(1);
    expect(deps.uploadAttachment).toHaveBeenCalledTimes(1);
    expect(deps.linkAttachmentToWorkItem).toHaveBeenCalledTimes(1);
    expect(deps.addWorkItemComment).toHaveBeenCalledTimes(1);
  });

  test('posts the comment as HTML, converting the Markdown summary', async () => {
    const config = cfg();
    const addWorkItemComment = mock(() => Promise.resolve({}));
    const deps = makeDeps({
      generateDocs: mock((_cfg, ctx: DocsContext) => {
        writeFileSync(ctx.outputPath, '# Article\n');
        return Promise.resolve('## Verdict\n\n**PASS** — documents `CB-3631`.');
      }),
      addWorkItemComment,
    });

    await processDocsItem(config, 42, deps);

    expect(addWorkItemComment).toHaveBeenCalledTimes(1);
    const comment = (addWorkItemComment.mock.calls[0] as unknown[])[2] as string;
    expect(comment).toContain('<b>Documentation article generated and attached:</b>');
    expect(comment).toContain('<strong>PASS</strong>');
    expect(comment).toContain('<code>CB-3631</code>');
    // raw Markdown tokens must not leak into the rendered comment
    expect(comment).not.toContain('## Verdict');
    expect(comment).not.toContain('**PASS**');
  });

  test('posts only the marked comment block, not the validator dump', async () => {
    const config = cfg();
    const addWorkItemComment = mock(() => Promise.resolve({}));
    const deps = makeDeps({
      generateDocs: mock((_cfg, ctx: DocsContext) => {
        writeFileSync(ctx.outputPath, '# Article\n');
        return Promise.resolve(
          'Validation Report\nAC01 — Bold UI term accuracy\nVerdict: PASS\n\n' +
            '<<<WORKITEM-COMMENT>>>\n' +
            'Documents the Request Header Log feature.\n\n' +
            'No content concerns — all UI terms and behavior traced to the AL code.\n' +
            '<<<END-WORKITEM-COMMENT>>>',
        );
      }),
      addWorkItemComment,
    });

    await processDocsItem(config, 42, deps);

    const comment = (addWorkItemComment.mock.calls[0] as unknown[])[2] as string;
    expect(comment).toContain('Documents the Request Header Log feature.');
    expect(comment).toContain('No content concerns');
    // the validator report outside the markers must not reach the comment
    expect(comment).not.toContain('Validation Report');
    expect(comment).not.toContain('AC01');
    expect(comment).not.toContain('Verdict: PASS');
    expect(comment).not.toContain('WORKITEM-COMMENT');
  });

  test('extractCommentBody falls back to the whole message without markers', () => {
    expect(extractCommentBody('  plain summary  ')).toBe('plain summary');
  });

  // Regression: on an `update` run the agent produces the delta note as its final
  // message and skips both the Write and the <<<ARTICLE>>>/<<<WORKITEM-COMMENT>>>
  // markers. The pipeline must still attach the note and post a sane comment
  // instead of dumping the note to the terminal and failing the item.
  test('recovers an unmarked delta note from the final message and delivers it', async () => {
    const config = cfg();
    const deltaNote =
      '# Update to CB-23 — Configuring export settings\n\n' +
      '> **This is an update to an existing article, not a standalone page.** Apply the edits below.\n\n' +
      'Target file: `Payment Export/Setup/Configuring export settings.md`\n' +
      'Work item: 42\n\n' +
      '## What changed\n\nThe **Payment Method Filter** field was renamed to **Default Payment Method Filter**.\n\n' +
      '## Suggested edits\n\n- Rename the field references.\n\n' +
      '## Points to verify before publishing\n\n- Confirm the section location.';
    const addWorkItemComment = mock(() => Promise.resolve({}));
    const uploadAttachment = mock(() =>
      Promise.resolve({ id: 'a1', url: 'https://example.com/a1' }),
    );
    const deps = makeDeps({
      classifyDocs: mock(() =>
        Promise.resolve({
          kind: 'update' as const,
          docsFolder: 'continia-banking',
          idPrefix: 'CB',
          target: 'CB-23',
          candidates: [],
          reasoning: 'existing article documents the page',
        }),
      ),
      // agent writes NOTHING and returns the bare note (no markers) — the failure mode
      generateDocs: mock(() => Promise.resolve(deltaNote)),
      uploadAttachment,
      addWorkItemComment,
    });

    const result = await processDocsItem(config, 42, deps);

    expect(result.documented).toBe(true);
    expect(result.articlePath).toContain('workitem-42-update-CB-23.md');
    // the recovered note is attached
    expect(uploadAttachment).toHaveBeenCalledTimes(1);
    const attached = (uploadAttachment.mock.calls[0] as unknown[])[2] as string;
    expect(attached).toContain('# Update to CB-23');
    expect(attached).toContain('Default Payment Method Filter');
    // the comment is the short synthesized note, NOT the whole delta note
    const comment = (addWorkItemComment.mock.calls[0] as unknown[])[2] as string;
    expect(comment).toContain('recovered from the agent');
    expect(comment).not.toContain('Suggested edits');
  });

  test('fails closed when the message has no recognizable deliverable', async () => {
    const config = cfg();
    const deps = makeDeps({
      classifyDocs: mock(() =>
        Promise.resolve({ kind: 'update' as const, docsFolder: 'continia-banking', idPrefix: 'CB', target: 'CB-23', candidates: [], reasoning: 'x' }),
      ),
      generateDocs: mock(() =>
        Promise.resolve("I explored the code but couldn't find the feature, so I stopped."),
      ),
    });

    const result = await processDocsItem(config, 42, deps);

    expect(result.documented).toBe(false);
    expect(deps.uploadAttachment).toHaveBeenCalledTimes(0);
  });

  test('dry-run: writes article but performs no ADO writes', async () => {
    const config = cfg({ dryRun: true });
    const deps = makeDeps();

    const result = await processDocsItem(config, 42, deps);

    expect(result.documented).toBe(true);
    expect(deps.uploadAttachment).toHaveBeenCalledTimes(0);
    expect(deps.linkAttachmentToWorkItem).toHaveBeenCalledTimes(0);
    expect(deps.addWorkItemComment).toHaveBeenCalledTimes(0);
    // junctions still cleaned up
    expect(deps.removeSkillJunctions).toHaveBeenCalledTimes(1);
    // summary written to a sibling file rather than dumped to the terminal
    const summaryPath = join(outDir, 'workitem-42-summary.md');
    expect(existsSync(summaryPath)).toBe(true);
    expect(readFileSync(summaryPath, 'utf-8')).toContain('VALIDATOR: PASS');
    expect(result.summaryPath).toBe(summaryPath);
  });

  test('fetches PR context for linked pull requests', async () => {
    const config = cfg();
    const getPr = mock(() =>
      Promise.resolve({
        pullRequestId: 7,
        title: 'PR',
        description: '',
        status: 'active',
        sourceRefName: '',
        targetRefName: '',
        changedFiles: [],
      }),
    );
    const deps = makeDeps({
      parsePullRequestRefs: mock(() => [
        { projectId: 'p', repoId: 'r', pullRequestId: 7 },
      ]),
      getPullRequestContext: getPr,
    });

    await processDocsItem(config, 42, deps);
    expect(getPr).toHaveBeenCalledTimes(1);
  });

  test('hands the agent the snapshotted PR and removes the snapshot afterwards', async () => {
    const config = cfg();
    const livePr: PrContext = {
      pullRequestId: 7,
      title: 'PR',
      description: '',
      status: 'active',
      sourceRefName: '',
      targetRefName: '',
      changedFiles: ['/app/A.Page.al'],
      repoId: 'r',
      headCommitId: 'head',
    };
    const snapshot = { commitId: 'head', dir: join(outDir, 'snap'), files: ['/app/A.Page.al'], deletedFiles: [] };
    const snapshotPullRequest = mock((_cfg: AppConfig, _id: number, pr: PrContext) =>
      Promise.resolve({ ...pr, snapshot }),
    );
    const removeSnapshots = mock(() => {});
    let seenByClassifier: PrContext[] = [];
    let seenByDrafter: PrContext[] = [];
    const deps = makeDeps({
      parsePullRequestRefs: mock(() => [{ projectId: 'p', repoId: 'r', pullRequestId: 7 }]),
      getPullRequestContext: mock(() => Promise.resolve(livePr)),
      snapshotPullRequest,
      removeSnapshots,
      classifyDocs: mock((_cfg: AppConfig, ctx: ClassifierContext) => {
        seenByClassifier = ctx.pullRequests;
        return Promise.resolve({
          kind: 'newfeature' as const,
          docsFolder: 'continia-banking',
          idPrefix: 'CB',
          candidates: [],
          reasoning: 'test',
        });
      }),
      generateDocs: mock((_cfg: AppConfig, ctx: DocsContext) => {
        seenByDrafter = ctx.pullRequests;
        // The snapshot must still exist while the agent runs.
        expect(removeSnapshots).not.toHaveBeenCalled();
        writeFileSync(ctx.outputPath, '# Article\n');
        return Promise.resolve('VALIDATOR: PASS');
      }),
    });

    const result = await processDocsItem(config, 42, deps);

    expect(result.documented).toBe(true);
    expect(snapshotPullRequest).toHaveBeenCalledTimes(1);
    expect(seenByClassifier[0]!.snapshot).toEqual(snapshot);
    expect(seenByDrafter[0]!.snapshot).toEqual(snapshot);
    expect(removeSnapshots).toHaveBeenCalledTimes(1);
  });

  test('fails the item, without drafting, when an unmerged PR cannot be snapshotted', async () => {
    const config = cfg();
    const removeSnapshots = mock(() => {});
    const deps = makeDeps({
      parsePullRequestRefs: mock(() => [{ projectId: 'p', repoId: 'r', pullRequestId: 7 }]),
      getPullRequestContext: mock(() =>
        Promise.resolve({
          pullRequestId: 7,
          title: 'PR',
          description: '',
          status: 'active',
          sourceRefName: '',
          targetRefName: '',
          changedFiles: ['/app/A.Page.al'],
        }),
      ),
      snapshotPullRequest: mock(() => Promise.reject(new Error('PR #7: could not read /app/A.Page.al'))),
      removeSnapshots,
    });

    const result = await processDocsItem(config, 42, deps);

    expect(result.documented).toBe(false);
    expect(result.error).toContain('PR #7');
    expect(deps.classifyDocs).not.toHaveBeenCalled();
    expect(deps.generateDocs).not.toHaveBeenCalled();
    expect(removeSnapshots).toHaveBeenCalledTimes(1);
  });

  test('fails when the agent produces no article file and no recoverable article block', async () => {
    const config = cfg();
    const deps = makeDeps({
      generateDocs: mock(() => Promise.resolve('done')), // writes nothing
    });

    const result = await processDocsItem(config, 42, deps);
    expect(result.documented).toBe(false);
    expect(result.error).toContain('did not produce a deliverable');
    expect(deps.uploadAttachment).toHaveBeenCalledTimes(0);
    expect(deps.removeSkillJunctions).toHaveBeenCalledTimes(1);
  });

  test('recovers the article from the agent message when no file was written', async () => {
    const config = cfg();
    const article = '```meta\nid: CB-999\n```\n\n# Recovered Feature\n\nBody text.';
    const deps = makeDeps({
      // Agent drafted the article inline and forgot to Write the file.
      generateDocs: mock(() =>
        Promise.resolve(
          `Here is the article.\n\n<<<ARTICLE>>>\n${article}\n<<<END-ARTICLE>>>\n\n` +
            `<<<WORKITEM-COMMENT>>>\nDocuments the recovered feature.\n<<<END-WORKITEM-COMMENT>>>`,
        ),
      ),
    });

    const result = await processDocsItem(config, 42, deps);

    expect(result.documented).toBe(true);
    expect(result.articlePath).toContain('workitem-42-newfeature.md');
    // The recovered article was written to disk and uploaded.
    expect(existsSync(result.articlePath!)).toBe(true);
    expect(readFileSync(result.articlePath!, 'utf-8')).toContain('# Recovered Feature');
    expect(deps.uploadAttachment).toHaveBeenCalledTimes(1);
    expect(deps.linkAttachmentToWorkItem).toHaveBeenCalledTimes(1);
    expect(deps.addWorkItemComment).toHaveBeenCalledTimes(1);
  });

  test('recoverDeliverableFromMessage salvages an unmarked update note', () => {
    const msg =
      'Here is the delta note.\n\n# Update to CB-23 — Configuring export settings\n\n## What changed\n\nRenamed a field.';
    const body = recoverDeliverableFromMessage(msg, 'update');
    // starts at the scaffold heading, dropping the preamble chatter
    expect(body?.startsWith('# Update to CB-23')).toBe(true);
    expect(body).toContain('Renamed a field.');
  });

  test('recoverDeliverableFromMessage strips coordination markers before salvaging', () => {
    const msg =
      '# Update to CB-23 — Title\n\n## What changed\n\nX.\n\n' +
      '<<<DOCS-OUTPUT-KIND>>>\nkind: update\ntarget: CB-23\n<<<END-DOCS-OUTPUT-KIND>>>';
    const body = recoverDeliverableFromMessage(msg, 'update');
    expect(body).toContain('## What changed');
    expect(body).not.toContain('DOCS-OUTPUT-KIND');
  });

  test('recoverDeliverableFromMessage salvages a newfeature article by its meta block', () => {
    const msg = 'preamble\n\n```meta\ntitle: X\n```\n\n# X\n\nBody.';
    const body = recoverDeliverableFromMessage(msg, 'newfeature');
    expect(body?.startsWith('```meta')).toBe(true);
  });

  test('recoverDeliverableFromMessage returns null for non-deliverable chatter', () => {
    expect(recoverDeliverableFromMessage('I could not find the feature.', 'update')).toBeNull();
    expect(recoverDeliverableFromMessage('Just some notes, no article.', 'newfeature')).toBeNull();
  });

  test('extractArticleBody returns the marked block, or null when absent', () => {
    expect(
      extractArticleBody('pre\n<<<ARTICLE>>>\n# Title\nbody\n<<<END-ARTICLE>>>\npost'),
    ).toBe('# Title\nbody');
    expect(extractArticleBody('no markers here')).toBeNull();
  });

  test('removes junctions even if generation throws', async () => {
    const config = cfg();
    const deps = makeDeps({
      generateDocs: mock(() => Promise.reject(new Error('boom'))),
    });

    const result = await processDocsItem(config, 42, deps);
    expect(result.documented).toBe(false);
    expect(result.error).toContain('boom');
    expect(deps.removeSkillJunctions).toHaveBeenCalledTimes(1);
  });

  test('sums classifier and drafting spend, and carries title and product, on success', async () => {
    const deps = makeDeps({
      classifyDocs: mock((_c: AppConfig, _ctx: ClassifierContext, onCost?: (usd: number) => void) => {
        onCost?.(0.12);
        return Promise.resolve({
          kind: 'newfeature' as const,
          docsFolder: 'continia-banking',
          idPrefix: 'CB',
          candidates: [],
          reasoning: 'test',
        });
      }),
      generateDocs: mock((_c: AppConfig, ctx: DocsContext, onCost?: (usd: number) => void) => {
        onCost?.(1.5);
        writeFileSync(ctx.outputPath, '# Article\n');
        return Promise.resolve('VALIDATOR: PASS');
      }),
    });

    const result = await processDocsItem(cfg(), 42, deps);
    expect(result.documented).toBe(true);
    expect(result.costUsd).toBe(1.62);
    expect(result.title).toBe(String(mockWorkItem().fields['System.Title']));
    expect(result.productName).toBe('Continia Banking');
  });

  test('keeps the spend of a run that fails after the agents ran', async () => {
    const deps = makeDeps({
      generateDocs: mock((_c: AppConfig, _ctx: DocsContext, onCost?: (usd: number) => void) => {
        onCost?.(0.75);
        return Promise.reject(new Error('boom'));
      }),
    });

    const result = await processDocsItem(cfg(), 42, deps);
    expect(result.documented).toBe(false);
    expect(result.costUsd).toBe(0.75);
    expect(result.productName).toBe('Continia Banking');
  });

  test('an update deliverable is named for its target id and framed as an update', async () => {
    const config = cfg();
    const uploadAttachment = mock(() =>
      Promise.resolve({ id: 'a1', url: 'https://example.com/a1' }),
    );
    const addWorkItemComment = mock(() => Promise.resolve({}));
    const deps = makeDeps({
      classifyDocs: mock(() =>
        Promise.resolve({
          kind: 'update' as const,
          docsFolder: 'continia-banking',
          idPrefix: 'CB',
          target: 'CB-142',
          candidates: [],
          reasoning: 'documented page',
        }),
      ),
      generateDocs: mock((_cfg, ctx: DocsContext) => {
        writeFileSync(ctx.outputPath, '# Update to CB-142\n');
        return Promise.resolve(
          '<<<WORKITEM-COMMENT>>>\nDelta update to the Payment approval article.\n<<<END-WORKITEM-COMMENT>>>\n' +
            '<<<DOCS-OUTPUT-KIND>>>\nkind: update\ntarget: CB-142\n<<<END-DOCS-OUTPUT-KIND>>>',
        );
      }),
      uploadAttachment,
      addWorkItemComment,
    });

    const result = await processDocsItem(config, 42, deps);

    expect(result.documented).toBe(true);
    expect(result.articlePath).toContain('workitem-42-update-CB-142.md');
    // The attachment carries the typed, target-bearing name.
    const attachName = (uploadAttachment.mock.calls[0] as unknown[])[1] as string;
    expect(attachName).toBe('workitem-42-update-CB-142.md');
    // The comment header is framed as an update for the target id, not a new article.
    const comment = (addWorkItemComment.mock.calls[0] as unknown[])[2] as string;
    expect(comment).toContain('Documentation update for CB-142 attached:');
    expect(comment).not.toContain('article generated');
  });

  test('scopes the docs path to the resolved product folder and passes prefix + repo', async () => {
    let seenCtx: DocsContext | undefined;
    let seenCfg: AppConfig | undefined;
    let seenClassifierCtx: ClassifierContext | undefined;
    const createSkillJunctions = mock(() => ['link-a']);
    const deps = makeDeps({
      createSkillJunctions,
      classifyDocs: mock((_c: AppConfig, cctx: ClassifierContext) => {
        seenClassifierCtx = cctx;
        return Promise.resolve({
          kind: 'newfeature' as const,
          docsFolder: 'continia-banking',
          idPrefix: 'CB',
          candidates: [],
          reasoning: '',
        });
      }),
      generateDocs: mock((c: AppConfig, ctx: DocsContext) => {
        seenCfg = c;
        seenCtx = ctx;
        writeFileSync(ctx.outputPath, '# Article\n');
        return Promise.resolve('ok');
      }),
    });

    const result = await processDocsItem(cfg(), 42, deps);

    expect(result.documented).toBe(true);
    // mockWorkItem's area path is Continia Software\Continia Banking\Banking Connectivity
    // A single-home product offers the classifier exactly one home.
    expect(seenClassifierCtx!.homes).toEqual([
      { docsFolder: 'continia-banking', prefix: 'CB', path: join(docsDir, 'en-us', 'continia-banking') },
    ]);
    expect(seenCtx!.docsRepoPath).toBe(join(docsDir, 'en-us', 'continia-banking'));
    expect(seenCtx!.productName).toBe('Continia Banking');
    expect(seenCtx!.idPrefix).toBe('CB');
    // The agent runs against the product's AL repo, resolved from targetRepoPaths.
    expect(seenCfg!.targetRepoPath).toBe('C:/repos/al-source');
    expect((createSkillJunctions.mock.calls[0] as unknown[])[0]).toBe('C:/repos/al-source');
  });

  test('selects the AL repo of the resolved product, not the default', async () => {
    mkdirSync(join(docsDir, 'en-us', 'continia-document-capture'), { recursive: true });
    let seenCfg: AppConfig | undefined;
    let seenCtx: DocsContext | undefined;
    const deps = makeDeps({
      getWorkItem: mock(() =>
        Promise.resolve(
          mockWorkItem({
            fields: {
              'System.Title': 'DC feature',
              'System.WorkItemType': 'Feature',
              'System.AreaPath': 'Continia Software\\Document Capture\\OCR',
            },
          }),
        ),
      ),
      classifyDocs: mock(() =>
        Promise.resolve({
          kind: 'newfeature' as const,
          docsFolder: 'continia-document-capture',
          idPrefix: 'DC',
          candidates: [],
          reasoning: '',
        }),
      ),
      generateDocs: mock((c: AppConfig, ctx: DocsContext) => {
        seenCfg = c;
        seenCtx = ctx;
        writeFileSync(ctx.outputPath, '# Article\n');
        return Promise.resolve('ok');
      }),
    });
    const config = cfg({
      targetRepoPaths: { CB: 'C:/repos/al-banking', DC: 'C:/repos/al-doccapture' },
    });

    const result = await processDocsItem(config, 42, deps);

    expect(result.documented).toBe(true);
    expect(seenCfg!.targetRepoPath).toBe('C:/repos/al-doccapture');
    expect(seenCtx!.idPrefix).toBe('DC');
    expect(seenCtx!.docsRepoPath).toBe(join(docsDir, 'en-us', 'continia-document-capture'));
  });

  // Continia Delivery Network (area segment "Continia eDocuments") is the one
  // product with two docs homes and an AL repo reached by repo key, not prefix.
  function cdnItem() {
    return mock(() =>
      Promise.resolve(
        mockWorkItem({
          fields: {
            'System.Title': 'eDocuments sending',
            'System.WorkItemType': 'Feature',
            'System.AreaPath': 'Continia Software\\Continia eDocuments',
          },
        }),
      ),
    );
  }

  function cdnClassifier(docsFolder: string, idPrefix: string) {
    return mock(() =>
      Promise.resolve({
        kind: 'newfeature' as const,
        docsFolder,
        idPrefix,
        candidates: [],
        reasoning: '',
      }),
    );
  }

  test('a Delivery Network item offers both docs homes and uses TARGET_REPO_PATH_CDN', async () => {
    mkdirSync(join(docsDir, 'en-us', 'continia-document-capture'), { recursive: true });
    mkdirSync(join(docsDir, 'en-us', 'continia-document-output'), { recursive: true });
    let seenClassifierCtx: ClassifierContext | undefined;
    let seenCfg: AppConfig | undefined;
    const deps = makeDeps({
      getWorkItem: cdnItem(),
      classifyDocs: mock((c: AppConfig, cctx: ClassifierContext) => {
        seenCfg = c;
        seenClassifierCtx = cctx;
        return Promise.resolve({
          kind: 'newfeature' as const,
          docsFolder: 'continia-document-capture',
          idPrefix: 'DC',
          candidates: [],
          reasoning: '',
        });
      }),
    });
    const config = cfg({ targetRepoPaths: { CB: 'C:/repos/al-banking', CDN: 'C:/repos/al-cdn' } });

    const result = await processDocsItem(config, 42, deps);

    expect(result.documented).toBe(true);
    expect(seenClassifierCtx!.productName).toBe('Continia Delivery Network');
    // Both homes reach the classifier, in registry order (DC then DO).
    expect(seenClassifierCtx!.homes).toEqual([
      { docsFolder: 'continia-document-capture', prefix: 'DC', path: join(docsDir, 'en-us', 'continia-document-capture') },
      { docsFolder: 'continia-document-output', prefix: 'DO', path: join(docsDir, 'en-us', 'continia-document-output') },
    ]);
    expect(seenCfg!.targetRepoPath).toBe('C:/repos/al-cdn');
  });

  test('a docs home that is missing on disk is dropped, the product still runs', async () => {
    mkdirSync(join(docsDir, 'en-us', 'continia-document-output'), { recursive: true });
    let seenClassifierCtx: ClassifierContext | undefined;
    const deps = makeDeps({
      getWorkItem: cdnItem(),
      classifyDocs: mock((_c: AppConfig, cctx: ClassifierContext) => {
        seenClassifierCtx = cctx;
        return Promise.resolve({
          kind: 'newfeature' as const,
          docsFolder: 'continia-document-output',
          idPrefix: 'DO',
          candidates: [],
          reasoning: '',
        });
      }),
    });
    const config = cfg({ targetRepoPaths: { CDN: 'C:/repos/al-cdn' } });

    const result = await processDocsItem(config, 42, deps);

    expect(result.documented).toBe(true);
    expect(seenClassifierCtx!.homes).toHaveLength(1);
    expect(seenClassifierCtx!.homes[0]!.prefix).toBe('DO');
  });

  // Dropping a home silently would classify a capture-side change into the
  // output folder with nothing in the record to explain it.
  test('a docs home missing on disk is reported, not just dropped', () => {
    mkdirSync(join(docsDir, 'en-us', 'continia-document-output'), { recursive: true });
    const resolution = resolveItemProduct(
      cfg({ targetRepoPaths: { CDN: 'C:/repos/al-cdn' } }),
      mockWorkItem({ fields: { 'System.AreaPath': 'Continia Software\\Continia eDocuments' } }),
    );

    expect('productIssue' in resolution).toBe(false);
    if ('productIssue' in resolution) return;
    expect(resolution.docsHomes.map((h) => h.prefix)).toEqual(['DO']);
    expect(resolution.missingHomes.map((h) => h.docsFolder)).toEqual([
      'continia-document-capture',
    ]);
    expect(resolution.missingHomes[0]!.path).toBe(
      join(docsDir, 'en-us', 'continia-document-capture'),
    );
  });

  test('a product whose homes all exist reports none missing', () => {
    const resolution = resolveItemProduct(cfg(), mockWorkItem());

    expect('productIssue' in resolution).toBe(false);
    if ('productIssue' in resolution) return;
    expect(resolution.missingHomes).toEqual([]);
  });

  test('a Delivery Network item with neither docs home → productIssue naming both paths', async () => {
    const deps = makeDeps({ getWorkItem: cdnItem() });
    const config = cfg({ targetRepoPaths: { CDN: 'C:/repos/al-cdn' } });

    const result = await processDocsItem(config, 42, deps);

    expect(result.documented).toBe(false);
    expect(result.productIssue).toContain(join(docsDir, 'en-us', 'continia-document-capture'));
    expect(result.productIssue).toContain(join(docsDir, 'en-us', 'continia-document-output'));
    expect(deps.generateDocs).toHaveBeenCalledTimes(0);
  });

  test('a Delivery Network item without TARGET_REPO_PATH_CDN → productIssue naming that var', async () => {
    mkdirSync(join(docsDir, 'en-us', 'continia-document-capture'), { recursive: true });
    const deps = makeDeps({ getWorkItem: cdnItem() });

    const result = await processDocsItem(cfg(), 42, deps); // only CB configured

    expect(result.documented).toBe(false);
    expect(result.productIssue).toContain('TARGET_REPO_PATH_CDN');
  });

  test('a target file that lives in the other docs home is flagged in the comment', async () => {
    mkdirSync(join(docsDir, 'en-us', 'continia-document-capture'), { recursive: true });
    mkdirSync(join(docsDir, 'en-us', 'continia-document-output', 'sub'), { recursive: true });
    writeFileSync(join(docsDir, 'en-us', 'continia-document-output', 'sub', 'sending.md'), '# S\n');
    const addWorkItemComment = mock(() => Promise.resolve({}));
    const deps = makeDeps({
      getWorkItem: cdnItem(),
      classifyDocs: mock(() =>
        Promise.resolve({
          kind: 'update' as const,
          docsFolder: 'continia-document-capture',
          idPrefix: 'DC',
          target: 'DC-7',
          targetFile: 'sub/sending.md',
          candidates: [],
          reasoning: '',
        }),
      ),
      generateDocs: mock((_c: AppConfig, ctx: DocsContext) => {
        writeFileSync(ctx.outputPath, '# Update to DC-7\n');
        return Promise.resolve('<<<WORKITEM-COMMENT>>>\nDelta note.\n<<<END-WORKITEM-COMMENT>>>');
      }),
      addWorkItemComment,
    });
    const config = cfg({ targetRepoPaths: { CDN: 'C:/repos/al-cdn' } });

    const result = await processDocsItem(config, 42, deps);

    expect(result.documented).toBe(true);
    const comment = (addWorkItemComment.mock.calls[0] as unknown[])[2] as string;
    expect(comment).toContain('continia-document-output');
    expect(comment).toContain('sub/sending.md');
    expect(comment).toContain('DC-7');
  });

  test('the home the classifier chose drives the drafting context', async () => {
    mkdirSync(join(docsDir, 'en-us', 'continia-document-capture'), { recursive: true });
    mkdirSync(join(docsDir, 'en-us', 'continia-document-output'), { recursive: true });
    let seenCtx: DocsContext | undefined;
    const deps = makeDeps({
      getWorkItem: cdnItem(),
      classifyDocs: cdnClassifier('continia-document-output', 'DO'),
      generateDocs: mock((_c: AppConfig, ctx: DocsContext) => {
        seenCtx = ctx;
        writeFileSync(ctx.outputPath, '# Article\n');
        return Promise.resolve('ok');
      }),
    });
    const config = cfg({ targetRepoPaths: { CDN: 'C:/repos/al-cdn' } });

    const result = await processDocsItem(config, 42, deps);

    expect(result.documented).toBe(true);
    expect(seenCtx!.docsRepoPath).toBe(join(docsDir, 'en-us', 'continia-document-output'));
    expect(seenCtx!.idPrefix).toBe('DO');
    expect(seenCtx!.productName).toBe('Continia Delivery Network');
  });

  test('unmapped area path → productIssue, no agent run, no junctions', async () => {
    const generateDocs = mock(() => Promise.resolve('should not run'));
    const deps = makeDeps({
      getWorkItem: mock(() =>
        Promise.resolve(
          mockWorkItem({
            fields: {
              'System.Title': 'Infra task',
              'System.WorkItemType': 'Task',
              'System.AreaPath': 'Continia Software\\InHouse',
            },
          }),
        ),
      ),
      generateDocs,
    });

    const result = await processDocsItem(cfg(), 42, deps);

    expect(result.documented).toBe(false);
    expect(result.productIssue).toContain('does not map to a known Continia product');
    expect(result.productIssue).toContain('Continia Software\\InHouse');
    expect(generateDocs).toHaveBeenCalledTimes(0);
    expect(deps.createSkillJunctions).toHaveBeenCalledTimes(0);
    // The processor itself does not comment — the watcher does, exactly once.
    expect(deps.addWorkItemComment).toHaveBeenCalledTimes(0);
  });

  test('resolved product without a configured AL repo → productIssue naming the env var', async () => {
    mkdirSync(join(docsDir, 'en-us', 'continia-document-capture'), { recursive: true });
    const deps = makeDeps({
      getWorkItem: mock(() =>
        Promise.resolve(
          mockWorkItem({
            fields: { 'System.AreaPath': 'Continia Software\\Document Capture' },
          }),
        ),
      ),
    });

    const result = await processDocsItem(cfg(), 42, deps); // only CB configured

    expect(result.documented).toBe(false);
    expect(result.productIssue).toContain('TARGET_REPO_PATH_DC');
  });

  test('missing product docs folder → productIssue listing the path tried', async () => {
    rmSync(join(docsDir, 'en-us', 'continia-banking'), { recursive: true, force: true });
    const deps = makeDeps();

    const result = await processDocsItem(cfg(), 42, deps);

    expect(result.documented).toBe(false);
    expect(result.productIssue).toContain('docs folder was not found');
    expect(result.productIssue).toContain(join(docsDir, 'en-us', 'continia-banking'));
  });

  test('a changelog deliverable is named and framed as a changelog entry', async () => {
    const config = cfg();
    const addWorkItemComment = mock(() => Promise.resolve({}));
    const deps = makeDeps({
      classifyDocs: mock(() =>
        Promise.resolve({ kind: 'changelog' as const, docsFolder: 'continia-banking', idPrefix: 'CB', candidates: [], reasoning: 'bug fix' }),
      ),
      generateDocs: mock((_cfg, ctx: DocsContext) => {
        writeFileSync(ctx.outputPath, 'Changelog: fixed a rounding bug.\n');
        return Promise.resolve(
          '<<<DOCS-OUTPUT-KIND>>>\nkind: changelog\n<<<END-DOCS-OUTPUT-KIND>>>',
        );
      }),
      addWorkItemComment,
    });

    const result = await processDocsItem(config, 42, deps);

    expect(result.articlePath).toContain('workitem-42-changelog.md');
    const comment = (addWorkItemComment.mock.calls[0] as unknown[])[2] as string;
    expect(comment).toContain('Changelog entry generated and attached:');
  });

  test('classifier decision drives the deliverable filename (drafter marker cannot override)', async () => {
    const config = cfg();
    const deps = makeDeps({
      classifyDocs: mock(() =>
        Promise.resolve({
          kind: 'update' as const,
          docsFolder: 'continia-banking',
          idPrefix: 'CB',
          target: 'CB-33',
          targetFile: 'Reconciliation/Account identification methods.md',
          candidates: [],
          reasoning: 'documented page',
        }),
      ),
      generateDocs: mock((_cfg, ctx: DocsContext) => {
        writeFileSync(ctx.outputPath, '# Update note\n');
        // drafter marker disagrees — classifier must win
        return Promise.resolve(
          'done\n<<<DOCS-OUTPUT-KIND>>>\nkind: newfeature\n<<<END-DOCS-OUTPUT-KIND>>>',
        );
      }),
    });

    const result = await processDocsItem(config, 42, deps);

    expect(result.documented).toBe(true);
    expect(result.articlePath).toContain('workitem-42-update-CB-33.md');
  });

  test('passes the classification into the drafting context', async () => {
    const config = cfg();
    let seen: DocsContext | undefined;
    const deps = makeDeps({
      classifyDocs: mock(() =>
        Promise.resolve({ kind: 'changelog' as const, docsFolder: 'continia-banking', idPrefix: 'CB', candidates: [], reasoning: 'bug fix' }),
      ),
      generateDocs: mock((_cfg, ctx: DocsContext) => {
        seen = ctx;
        writeFileSync(ctx.outputPath, 'entry\n');
        return Promise.resolve('done');
      }),
    });

    await processDocsItem(config, 42, deps);

    expect(seen!.classification.kind).toBe('changelog');
  });

  test('classifier failure fails the item before any drafting or junctions', async () => {
    const config = cfg();
    const deps = makeDeps({
      classifyDocs: mock(() => Promise.reject(new Error('no parseable block'))),
    });

    const result = await processDocsItem(config, 42, deps);

    expect(result.documented).toBe(false);
    expect(result.error).toContain('no parseable block');
    expect(deps.createSkillJunctions).toHaveBeenCalledTimes(0);
    expect(deps.generateDocs).toHaveBeenCalledTimes(0);
  });

  test('newfeature candidates are appended to the posted comment as merge suggestions', async () => {
    const config = cfg();
    const addWorkItemComment = mock(() => Promise.resolve({}));
    const deps = makeDeps({
      classifyDocs: mock(() =>
        Promise.resolve({
          kind: 'newfeature' as const,
          docsFolder: 'continia-banking',
          idPrefix: 'CB',
          candidates: [
            { id: 'CB-33', file: 'Reconciliation/Account identification methods.md', docsFolder: 'continia-banking', reason: 'documents the rules page' },
            { id: 'CB-161', file: 'Using Templates in Banking Import.md', docsFolder: 'continia-banking', reason: 'documents templates' },
          ],
          reasoning: '',
        }),
      ),
      addWorkItemComment,
    });

    await processDocsItem(config, 42, deps);

    const comment = (addWorkItemComment.mock.calls[0] as unknown[])[2] as string;
    expect(comment).toContain('candidates for updating instead');
    expect(comment).toContain('CB-33');
    expect(comment).toContain('CB-161');
  });

  test('update runner-up candidates are posted as "also relates to"', async () => {
    const config = cfg();
    const addWorkItemComment = mock(() => Promise.resolve({}));
    const deps = makeDeps({
      classifyDocs: mock(() =>
        Promise.resolve({
          kind: 'update' as const,
          docsFolder: 'continia-banking',
          idPrefix: 'CB',
          target: 'CB-33',
          candidates: [{ id: 'CB-161', file: '', docsFolder: 'continia-banking', reason: 'templates concept' }],
          reasoning: '',
        }),
      ),
      addWorkItemComment,
    });

    await processDocsItem(config, 42, deps);

    const comment = (addWorkItemComment.mock.calls[0] as unknown[])[2] as string;
    expect(comment).toContain('Also relates to');
    expect(comment).toContain('CB-161');
  });
});

// `target` and `targetFile` are two signals for the same thing. The prefix wins
// (it names the deliverable), but when the file plainly lives in the other home
// the two contradict each other and a human has to see it.
describe('targetFileHomeMismatch', () => {
  let homes: ResolvedHome[];

  beforeEach(() => {
    docsDir = mkdtempSync(join(tmpdir(), 'mismatch-'));
    homes = [
      { docsFolder: 'continia-document-capture', prefix: 'DC', path: join(docsDir, 'continia-document-capture') },
      { docsFolder: 'continia-document-output', prefix: 'DO', path: join(docsDir, 'continia-document-output') },
    ];
    for (const h of homes) mkdirSync(join(h.path, 'sub'), { recursive: true });
  });
  afterEach(() => rmSync(docsDir, { recursive: true, force: true }));

  const update = (target: string, targetFile: string, docsFolder: string, idPrefix: string) => ({
    kind: 'update' as const,
    docsFolder,
    idPrefix,
    target,
    targetFile,
    candidates: [],
    reasoning: '',
  });

  test('reports the other home when the target file only exists there', () => {
    writeFileSync(join(homes[1]!.path, 'sub', 'sending.md'), '# Sending\n');
    const other = targetFileHomeMismatch(
      update('DC-7', 'sub/sending.md', 'continia-document-capture', 'DC'),
      homes,
    );
    expect(other?.docsFolder).toBe('continia-document-output');
  });

  test('reports nothing when the target file is in the chosen home', () => {
    writeFileSync(join(homes[0]!.path, 'sub', 'receiving.md'), '# Receiving\n');
    expect(
      targetFileHomeMismatch(
        update('DC-7', 'sub/receiving.md', 'continia-document-capture', 'DC'),
        homes,
      ),
    ).toBeUndefined();
  });

  test('reports nothing when the file exists in neither home (a stale or wrong path)', () => {
    expect(
      targetFileHomeMismatch(
        update('DC-7', 'sub/gone.md', 'continia-document-capture', 'DC'),
        homes,
      ),
    ).toBeUndefined();
  });

  test('reports nothing for a decision with no target file', () => {
    expect(
      targetFileHomeMismatch(
        {
          kind: 'newfeature',
          docsFolder: 'continia-document-capture',
          idPrefix: 'DC',
          candidates: [],
          reasoning: '',
        },
        homes,
      ),
    ).toBeUndefined();
  });
});

describe('candidateNote', () => {
  test('a candidate in the deliverable home keeps its bare relative path', () => {
    const note = candidateNote({
      kind: 'newfeature',
      docsFolder: 'continia-document-output',
      idPrefix: 'DO',
      candidates: [
        {
          id: 'DO-2',
          file: 'business-functionality/continia-edocuments/sending.md',
          docsFolder: 'continia-document-output',
          reason: 'sending side',
        },
      ],
      reasoning: '',
    });
    expect(note).toContain('`business-functionality/continia-edocuments/sending.md`');
    expect(note).not.toContain('continia-document-output/business-functionality');
  });

  test('a candidate in the other docs home is qualified with its folder', () => {
    const note = candidateNote({
      kind: 'update',
      docsFolder: 'continia-document-output',
      idPrefix: 'DO',
      target: 'DO-9',
      candidates: [
        {
          id: 'DC-1',
          file: 'business-functionality/continia-edocuments/receiving.md',
          docsFolder: 'continia-document-capture',
          reason: 'capture side',
        },
      ],
      reasoning: '',
    });
    expect(note).toContain('Also relates to');
    expect(note).toContain(
      '`continia-document-capture/business-functionality/continia-edocuments/receiving.md`',
    );
  });

  test('is empty without candidates', () => {
    expect(
      candidateNote({
        kind: 'newfeature',
        docsFolder: 'continia-banking',
        idPrefix: 'CB',
        candidates: [],
        reasoning: '',
      }),
    ).toBe('');
  });
});

describe('classifyItem', () => {
  beforeEach(() => {
    outDir = mkdtempSync(join(tmpdir(), 'clf-out-'));
    docsDir = mkdtempSync(join(tmpdir(), 'clf-docs-'));
    mkdirSync(join(docsDir, 'en-us', 'continia-banking'), { recursive: true });
  });
  afterEach(() => {
    rmSync(outDir, { recursive: true, force: true });
    rmSync(docsDir, { recursive: true, force: true });
  });

  test('classifies without drafting, junctions, or ADO writes', async () => {
    const config = cfg();
    const deps = makeDeps({
      classifyDocs: mock(() =>
        Promise.resolve({ kind: 'update' as const, docsFolder: 'continia-banking', idPrefix: 'CB', target: 'CB-33', candidates: [], reasoning: 'r' }),
      ),
    });

    const result = await classifyItem(config, 42, deps);

    expect('classification' in result && result.classification.target).toBe('CB-33');
    expect(deps.generateDocs).toHaveBeenCalledTimes(0);
    expect(deps.createSkillJunctions).toHaveBeenCalledTimes(0);
    expect(deps.uploadAttachment).toHaveBeenCalledTimes(0);
    expect(deps.addWorkItemComment).toHaveBeenCalledTimes(0);
  });

  test('returns productIssue for an unmapped area path', async () => {
    const config = cfg();
    const deps = makeDeps({
      getWorkItem: mock(() =>
        Promise.resolve(
          mockWorkItem({ fields: { ...mockWorkItem().fields, 'System.AreaPath': 'Continia Software\\InHouse' } }),
        ),
      ),
    });

    const result = await classifyItem(config, 42, deps);

    expect('productIssue' in result).toBe(true);
    expect(deps.classifyDocs).toHaveBeenCalledTimes(0);
  });
});

describe('forcing a new article', () => {
  beforeEach(() => {
    outDir = mkdtempSync(join(tmpdir(), 'force-out-'));
    docsDir = mkdtempSync(join(tmpdir(), 'force-docs-'));
    mkdirSync(join(docsDir, 'en-us', 'continia-banking'), { recursive: true });
  });
  afterEach(() => {
    rmSync(outDir, { recursive: true, force: true });
    rmSync(docsDir, { recursive: true, force: true });
  });

  const updateDecision = () =>
    mock(() =>
      Promise.resolve({
        kind: 'update' as const,
        docsFolder: 'continia-banking',
        idPrefix: 'CB',
        target: 'CB-161',
        targetFile: 'payments/export.md',
        candidates: [],
        reasoning: 'r',
      }),
    );
  const markerComment = () =>
    mock(() => Promise.resolve([{ id: 1, text: '<div>Own article please #new-article</div>' }]));
  const forceTagged = () =>
    mock(() =>
      Promise.resolve(
        mockWorkItem({ fields: { ...mockWorkItem().fields, 'System.Tags': 'write-docs; Write-Docs-New' } }),
      ),
    );

  test('gatherItemContext reports forceNew from a comment marker', async () => {
    const gathered = await gatherItemContext(cfg(), 42, makeDeps({ getWorkItemComments: markerComment() }));
    expect('forceNew' in gathered && gathered.forceNew).toBe('comment');
  });

  test('gatherItemContext reports forceNew from the force tag', async () => {
    const gathered = await gatherItemContext(cfg(), 42, makeDeps({ getWorkItem: forceTagged() }));
    expect('forceNew' in gathered && gathered.forceNew).toBe('tag');
  });

  test('gatherItemContext: no marker and no tag leaves forceNew unset', async () => {
    const gathered = await gatherItemContext(
      cfg(),
      42,
      makeDeps({ getWorkItemComments: mock(() => Promise.resolve([{ id: 1, text: 'A new article would be nice' }])) }),
    );
    expect('productIssue' in gathered).toBe(false);
    expect((gathered as { forceNew?: string }).forceNew).toBeUndefined();
  });

  test('classifyItem returns the forced decision', async () => {
    const deps = makeDeps({ classifyDocs: updateDecision(), getWorkItemComments: markerComment() });

    const result = await classifyItem(cfg(), 42, deps);

    if (!('classification' in result)) throw new Error('expected a classification');
    expect(result.classification.kind).toBe('newfeature');
    expect(result.classification.forced).toEqual({ by: 'comment', from: 'update', target: 'CB-161' });
    expect(result.classification.candidates[0]?.id).toBe('CB-161');
  });

  test('processDocsItem drafts a forced item as a new article and says so on the work item', async () => {
    const addWorkItemComment = mock(() => Promise.resolve({}));
    const uploadAttachment = mock(() => Promise.resolve({ id: 'a1', url: 'https://example.com/a1' }));
    const generateDocs = mock((_cfg: AppConfig, ctx: DocsContext) => {
      writeFileSync(ctx.outputPath, '# Article\n');
      return Promise.resolve('Documents the feature.');
    });
    const deps = makeDeps({
      classifyDocs: updateDecision(),
      getWorkItem: forceTagged(),
      addWorkItemComment,
      uploadAttachment,
      generateDocs,
    });

    const result = await processDocsItem(cfg(), 42, deps);

    expect(result.documented).toBe(true);
    const ctx = (generateDocs.mock.calls[0] as unknown[])[1] as DocsContext;
    expect(ctx.classification.kind).toBe('newfeature');
    expect(ctx.classification.target).toBeUndefined();
    expect((uploadAttachment.mock.calls[0] as unknown[])[1]).toBe(
      deliverableFileName(42, { kind: 'newfeature' }),
    );
    const comment = (addWorkItemComment.mock.calls[0] as unknown[])[2] as string;
    expect(comment).toContain('New article forced');
    expect(comment).toContain('write-docs-new');
    expect(comment).toContain('CB-161');
    expect(comment).not.toContain('#new-article');
  });

  test('a comment-forced run never echoes the marker back to the work item', async () => {
    const addWorkItemComment = mock(() => Promise.resolve({}));
    const deps = makeDeps({
      classifyDocs: updateDecision(),
      getWorkItemComments: markerComment(),
      addWorkItemComment,
    });

    await processDocsItem(cfg(), 42, deps);

    const comment = (addWorkItemComment.mock.calls[0] as unknown[])[2] as string;
    expect(comment).toContain('New article forced');
    expect(comment).toContain('a work-item comment');
    expect(comment).not.toContain('#new-article');
  });

  test('marker text quoted by the agents is neutralised before it reaches the work item', async () => {
    const addWorkItemComment = mock(() => Promise.resolve({}));
    const deps = makeDeps({
      classifyDocs: mock(() =>
        Promise.resolve({
          kind: 'update' as const,
          docsFolder: 'continia-banking',
          idPrefix: 'CB',
          target: 'CB-161',
          candidates: [
            { id: 'CB-200', file: 'a.md', docsFolder: 'continia-banking', reason: 'User asked for #new-article' },
          ],
          reasoning: 'r',
        }),
      ),
      getWorkItemComments: markerComment(),
      generateDocs: mock((_cfg: AppConfig, ctx: DocsContext) => {
        writeFileSync(ctx.outputPath, '# Article\n');
        return Promise.resolve(
          '<<<WORKITEM-COMMENT>>>\nWritten as requested ("Own article please #New-Article").\n<<<END-WORKITEM-COMMENT>>>',
        );
      }),
      addWorkItemComment,
    });

    await processDocsItem(cfg(), 42, deps);

    const comment = (addWorkItemComment.mock.calls[0] as unknown[])[2] as string;
    expect(comment).toContain('Written as requested');
    expect(comment).toContain('CB-200');
    expect(comment.toLowerCase()).not.toContain('#new-article');
    // What docsWriter posted must not force the next run once the user's comment is gone.
    expect(detectForceNew([stripHtmlToText(comment)], '', 'write-docs-new')).toBeUndefined();
  });

  test('a dry run writes the forced note, marker-free, to the summary file', async () => {
    const deps = makeDeps({
      classifyDocs: updateDecision(),
      getWorkItemComments: markerComment(),
      generateDocs: mock((_cfg: AppConfig, ctx: DocsContext) => {
        writeFileSync(ctx.outputPath, '# Article\n');
        return Promise.resolve('Quoting the request: #new-article');
      }),
    });

    const result = await processDocsItem(cfg({ dryRun: true }), 42, deps);

    const summary = readFileSync(result.summaryPath!, 'utf-8');
    expect(summary).toContain('New article forced');
    expect(summary).not.toContain('#new-article');
  });

  test('force requested but the classifier already chose a new article: no note', async () => {
    const addWorkItemComment = mock(() => Promise.resolve({}));
    const deps = makeDeps({ getWorkItemComments: markerComment(), addWorkItemComment });

    const result = await processDocsItem(cfg(), 42, deps);

    expect(result.documented).toBe(true);
    const comment = (addWorkItemComment.mock.calls[0] as unknown[])[2] as string;
    expect(comment).not.toContain('New article forced');
  });
});

describe('extractOutputKind', () => {
  test('defaults to newfeature when the marker is absent (backward compatible)', () => {
    expect(extractOutputKind('just a summary, no marker')).toEqual({ kind: 'newfeature' });
  });

  test('parses an update with its target id', () => {
    const msg = 'pre\n<<<DOCS-OUTPUT-KIND>>>\nkind: update\ntarget: CB-142\n<<<END-DOCS-OUTPUT-KIND>>>\npost';
    expect(extractOutputKind(msg)).toEqual({ kind: 'update', target: 'CB-142' });
  });

  test('parses update targets for any product prefix', () => {
    expect(
      extractOutputKind('<<<DOCS-OUTPUT-KIND>>>\nkind: update\ntarget: DC-178\n<<<END-DOCS-OUTPUT-KIND>>>'),
    ).toEqual({ kind: 'update', target: 'DC-178' });
    expect(
      extractOutputKind('<<<DOCS-OUTPUT-KIND>>>\nkind: update\ntarget: COPP-04\n<<<END-DOCS-OUTPUT-KIND>>>'),
    ).toEqual({ kind: 'update', target: 'COPP-04' });
  });

  test('parses newfeature and changelog kinds', () => {
    expect(
      extractOutputKind('<<<DOCS-OUTPUT-KIND>>>\nkind: newfeature\n<<<END-DOCS-OUTPUT-KIND>>>'),
    ).toEqual({ kind: 'newfeature' });
    expect(
      extractOutputKind('<<<DOCS-OUTPUT-KIND>>>\nkind: changelog\n<<<END-DOCS-OUTPUT-KIND>>>'),
    ).toEqual({ kind: 'changelog' });
  });

  test('drops a stray target on a non-update kind', () => {
    const msg = '<<<DOCS-OUTPUT-KIND>>>\nkind: newfeature\ntarget: CB-9\n<<<END-DOCS-OUTPUT-KIND>>>';
    expect(extractOutputKind(msg)).toEqual({ kind: 'newfeature' });
  });
});

describe('deliverableFileName', () => {
  test('encodes each kind in the filename', () => {
    expect(deliverableFileName(42, { kind: 'newfeature' })).toBe('workitem-42-newfeature.md');
    expect(deliverableFileName(42, { kind: 'update', target: 'CB-142' })).toBe(
      'workitem-42-update-CB-142.md',
    );
    expect(deliverableFileName(42, { kind: 'update' })).toBe('workitem-42-update.md');
    expect(deliverableFileName(42, { kind: 'changelog' })).toBe('workitem-42-changelog.md');
  });
});

describe('processDocsItem delivery to the parent of a task', () => {
  const PARENT = { rel: 'System.LinkTypes.Hierarchy-Reverse', url: 'https://dev.azure.com/o/p/_apis/wit/workItems/900' };
  const taskItem = (type = 'Task', relations = [PARENT]) => {
    const base = mockWorkItem();
    return mockWorkItem({ fields: { ...base.fields, 'System.WorkItemType': type }, relations });
  };

  beforeEach(() => {
    outDir = mkdtempSync(join(tmpdir(), 'proc-out-'));
    docsDir = mkdtempSync(join(tmpdir(), 'proc-docs-'));
    mkdirSync(join(docsDir, 'en-us', 'continia-banking'), { recursive: true });
  });
  afterEach(() => {
    rmSync(outDir, { recursive: true, force: true });
    rmSync(docsDir, { recursive: true, force: true });
  });

  test('a task with a parent: attachment and comment go to the parent, a pointer comment to the task', async () => {
    const config = cfg();
    const linkAttachmentToWorkItem = mock(() => Promise.resolve({}));
    const addWorkItemComment = mock(() => Promise.resolve({}));
    const deps = makeDeps({
      getWorkItem: mock(() => Promise.resolve(taskItem())),
      linkAttachmentToWorkItem,
      addWorkItemComment,
    });

    const result = await processDocsItem(config, 42, deps);

    expect(result.documented).toBe(true);
    expect(result.deliveredToId).toBe(900);
    expect(linkAttachmentToWorkItem).toHaveBeenCalledTimes(1);
    expect((linkAttachmentToWorkItem.mock.calls[0] as unknown[])[1]).toBe(900);
    // the file still carries the task's id: it is the task that was documented
    expect((linkAttachmentToWorkItem.mock.calls[0] as unknown[])[3]).toBe('workitem-42-newfeature.md');

    expect(addWorkItemComment).toHaveBeenCalledTimes(2);
    const [parentCall, taskCall] = addWorkItemComment.mock.calls as unknown[][];
    expect(parentCall![1]).toBe(900);
    expect(parentCall![2] as string).toContain('Documentation article generated and attached');
    expect(parentCall![2] as string).toContain('#42');
    expect(taskCall![1]).toBe(42);
    expect(taskCall![2] as string).toContain('added to parent work item');
    expect(taskCall![2] as string).toContain('#900');
  });

  test('a task without a parent is delivered on the task itself', async () => {
    const deps = makeDeps({ getWorkItem: mock(() => Promise.resolve(taskItem('Task', []))) });

    const result = await processDocsItem(cfg(), 42, deps);

    expect(result.documented).toBe(true);
    expect(result.deliveredToId).toBeUndefined();
    expect(deps.linkAttachmentToWorkItem).toHaveBeenCalledTimes(1);
    expect(deps.addWorkItemComment).toHaveBeenCalledTimes(1);
  });

  test('a non-task with a parent is delivered on the item itself', async () => {
    const linkAttachmentToWorkItem = mock(() => Promise.resolve({}));
    const deps = makeDeps({
      getWorkItem: mock(() => Promise.resolve(taskItem('User Story'))),
      linkAttachmentToWorkItem,
    });

    const result = await processDocsItem(cfg(), 42, deps);

    expect(result.deliveredToId).toBeUndefined();
    expect((linkAttachmentToWorkItem.mock.calls[0] as unknown[])[1]).toBe(42);
    expect(deps.addWorkItemComment).toHaveBeenCalledTimes(1);
  });

  test('a failed pointer comment does not fail the item', async () => {
    const addWorkItemComment = mock((_c: AppConfig, id: number) =>
      id === 42 ? Promise.reject(new Error('boom')) : Promise.resolve({}),
    );
    const deps = makeDeps({ getWorkItem: mock(() => Promise.resolve(taskItem())), addWorkItemComment });

    const result = await processDocsItem(cfg(), 42, deps);

    expect(result.documented).toBe(true);
    expect(result.deliveredToId).toBe(900);
  });

  test('a failed write on the parent fails the item and posts no pointer comment', async () => {
    const addWorkItemComment = mock(() => Promise.resolve({}));
    const deps = makeDeps({
      getWorkItem: mock(() => Promise.resolve(taskItem())),
      linkAttachmentToWorkItem: mock(() => Promise.reject(new Error('rule blocks edit'))),
      addWorkItemComment,
    });

    const result = await processDocsItem(cfg(), 42, deps);

    expect(result.documented).toBe(false);
    expect(result.error).toContain('rule blocks edit');
    expect(addWorkItemComment).toHaveBeenCalledTimes(0);
  });

  test('dry-run on a task performs no ADO writes', async () => {
    const deps = makeDeps({ getWorkItem: mock(() => Promise.resolve(taskItem())) });

    const result = await processDocsItem(cfg({ dryRun: true }), 42, deps);

    expect(result.documented).toBe(true);
    expect(deps.linkAttachmentToWorkItem).toHaveBeenCalledTimes(0);
    expect(deps.addWorkItemComment).toHaveBeenCalledTimes(0);
  });
});
