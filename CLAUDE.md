# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

docsWriter watches Azure DevOps for work items tagged `write-docs`, then auto-generates a documentation article for the feature. For each tagged item it reads the description, comments, and linked pull requests, junction-links its own docs-writing skills into the AL source repo, drives the Claude Agent SDK over that repo to produce a validated Continia documentation article, attaches the article to the work item, posts a confirmation comment, and removes the tag.

## Architecture

- **Runtime:** Bun (TypeScript)
- **Validation:** Zod for environment config
- **AI:** `@anthropic-ai/claude-agent-sdk` — the agent runs with `cwd` = the AL source repo and uses `Read/Grep/Glob/Bash/Skill/LSP/Write/Edit`
- **Testing:** Bun's built-in test framework

## Pipeline (per tagged work item)

1. `watcher.ts` polls `queryTaggedWorkItems` for both trigger tags: `writeDocsTag`, and `writeDocsNewTag` (which also forces a new article). Items are processed once; both trigger tags are removed after success.
2. `processor.ts` gathers context: `getWorkItem` (+relations) → `getWorkItemComments` → `parsePullRequestRefs` → `getPullRequestContext` (metadata + changed files + head commit) → `pr-snapshot.ts`: for a PR that is not merged (`active`), fetches every changed `.al` file at the head commit over REST into `OUTPUT_DIR/.pr-snapshots/workitem-<id>/` (removed in a `finally`). The AL repo holds merged code only, so the snapshot is the source of truth for those files. Non-optional: a snapshot failure fails the item (tag kept → retried).
3. `classifier.ts` runs a read-only classifier agent (Read/Grep/Glob/LSP, cwd = the product's AL repo) that decides `newfeature`/`update`/`changelog` + the target article — and, for a product with more than one docs home, which home — returned as a structured `<<<CLASSIFICATION>>>` block. Non-optional: a classifier failure fails the item (tag kept → retried). The decision drives the drafting prompt, the deliverable filename, and a code-generated candidate-articles note in the work-item comment. `force-new.ts` then applies the human override in code: when the work item carries the `writeDocsNewTag` tag or a comment containing `#new-article`, an `update`/`changelog` decision becomes `newfeature` (same docs home, the former target kept as first candidate, a note in the comment). docsWriter's own comments must never contain the literal marker.
4. `skill-linker.ts` junctions `.claude/skills/*` into `{TARGET_REPO_PATH}/.claude/skills/` (removed in a `finally`).
5. `generator.ts` runs the agent; it invokes `docs-article-generator`, auto-picks the next `<PREFIX>-###`, and writes the article to `OUTPUT_DIR`. Writes are fenced to `OUTPUT_DIR` via `canUseTool`.
6. `processor.ts` uploads the article as an attachment, links it, comments, and the watcher removes the tag. A work item of type Task that has a parent is delivered on the parent instead: the attachment, the comment and the `docsWrittenTag` go on the parent (`deliveredToId` in the result), and the task gets a short pointer comment. The trigger tags still come off the task. A task without a parent, and every other type, is delivered on the item itself.

## Key Patterns

- **Dependency injection** via `Deps` interfaces on every service for testability (no module mocking)
- **Exponential backoff retry** on Azure DevOps API calls (5xx/network errors)
- **Tool gating** — `makeCanUseTool` blocks destructive bash and fences `Write/Edit` to `OUTPUT_DIR` (enforces "attach only", nothing written into the source/docs repo)
- **Directory junctions** for skills (no admin needed on Windows), created/removed per run
- **JSON state store** with Set-based O(1) lookups + a daily generation cap
- **Polling watcher** with graceful SIGINT/SIGTERM shutdown; tag removal prevents reprocessing
- **Failure backoff** — after 3 consecutive failures an item is skipped (logged with its last error) for 1h, then 4h, then 24h; success or removing the tag resets it. Product-resolution failures are not counted

## Commands

- `bun test` — run all tests
- `bun run typecheck` — TypeScript type checking
- `bun run start` — start the watcher
- `bun run once` — single poll cycle
- `bun src/cli/index.ts debug-tags` — list tagged items
- `bun src/cli/index.ts test-item <id>` — dry-run a single item
- `bun src/cli/index.ts classify-item <id>` — classifier-only run for a work item (prints the JSON decision)

## File Layout

- `src/config/` — Zod env validation
- `src/sdk/` — Azure DevOps REST client (tags, comments, PRs, attachments)
- `src/services/` — watcher, processor, classifier (classification-only agent), force-new (forced-new-article override), generator (agent runner), skill-linker, skill-loader
- `src/prompts/` — `write-docs.md` system prompt
- `src/state/` — JSON persistence + daily cap
- `src/utils/` — HTML→text helper
- `src/types/` — shared interfaces
- `.claude/skills/` — docs-writing skills junction-linked into the source repo at run time
- `tests/` — mirrors src/ structure
