---
name: drop
description: Turn real work into a publishable Drop — a markdown draft in this repo, ready to paste into beehiiv. Excavates the source from git and transcripts, picks the article shape, and writes it.
disable-model-invocation: true
argument-hint: "What work should become a Drop? (a topic, a commit range, a session)"
---

A **Drop** is one thing learned from work that was actually done, published as an article and newsletter.

This skill writes a markdown file into `drops/` and nothing else. Chirag pastes it into beehiiv and sends it.

The work comes from a private client repo. The client's app is only the setting; the Drop is the Shopify lesson. Never name the client — see [Client-clean](#client-clean).

## Finding the source

Writing takes one pass. Finding the source takes the rest. Look in both places:

- **git** keeps the fixes: the commit history, the approach that was deleted, the design doc, the prototype. Files that no longer exist are still readable: `git show <sha>:"old/path.md"`.
- **transcripts** keep the symptoms: the exact error text, the confusion, the thing that made no sense at 2am. Nothing else keeps these. If the transcript is gone, so is the error string — and without an error string, nobody finds the Drop on Google.

Start with `git log --all --oneline -S'<api or symbol>'` and `--grep`. Read the commit *before* the fix, not just the fix.

## Step 1 — Ask which shape

Two shapes. Chirag picks, not you. Ask, and recommend one.

**Tutorial** — how to do X in your app today. No history, no old approach, no war story. The reader wants to build it now.

Keep tutorials simple. Following the Shopify docs closely is fine, and so is a step with no gotcha behind it. Each tutorial ships with a help video, so the article does not have to carry everything.

**War story** — the problem, what was tried, what it cost, the fix. The dead ends are the point: the error that made no sense, the doc page that was wrong, the hour lost. The reader has this problem right now and is searching for their symptom.

One source often makes both — a tutorial now, a war story later. Split rather than cram; the second one is cheap once the digging is done. When you split, each links the other in **one line**: *"why this and not X? — see [war story]"*.

## Step 2 — Prerequisites

Every Drop opens with a **Before you start** block. Keep the list as short as it can be — only what the reader truly cannot proceed without. A long list makes people leave.

1. Every prerequisite links somewhere. Never write a bare "you should know X."
2. Link a previous Drop if one covers it — check `drops/*.md` frontmatter first.
3. Otherwise link the exact official docs page, not the docs homepage.

```markdown
## Before you start

- An embedded Shopify admin app (Remix + App Bridge). → [Shopify: build an app](exact-url)
```

## Step 3 — Screenshots

Chirag captures images by hand. **Never invent a screenshot or say one exists.** Leave a slot and an instruction:

```markdown
![The app window open over the product list, close ✕ top right](./001-fullscreen/shot-2.png)
<!-- SHOT 2 — CAPTURE: after clicking Open; full admin viewport; window chrome + ✕ visible -->
```

- Images go in `drops/<slug>/shot-N.png`.
- Add a shot only where seeing it beats reading it — UI state, admin chrome, a result on screen. Code goes in a code fence, never a screenshot.
- End every draft with a **Shot list**: each `SHOT n` and what it must show, so Chirag captures them in one pass. He deletes the list before pasting.

## Step 4 — Frontmatter

```yaml
---
drop: 001
status: draft            # draft | ready | published
written: YYYY-MM-DD
shopify_api_version: 2026-01
verified_against: <what was actually run — versions, browser>
---
```

Shopify ships a new API version every quarter, so a Drop read six months later may teach a dead pattern. This lets the reader date it.

## Step 5 — Implementation prompt

Every Drop with follow-along steps ends with a prompt the reader can paste into any AI tool to build the boilerplate.

1. **Starts with the prerequisites.** Tell the tool to check each prerequisite from the Before you start block, and to set up any that is missing before doing anything else.
2. **Self-contained.** A tool with no context must succeed from the prompt alone. Name the framework, language, and API version. Never say "the article above."
3. **Tool-agnostic.** No `@`-mentions, no slash commands, no tool-specific syntax. It must work in Claude Code, Cursor, or a chat box.
4. **Boilerplate only.** Say what the tool must *not* invent: the reader's domain logic, data model, styling.
5. **Constraints section** — one line per gotcha the article found, written as an instruction: *"The child route must export its own `links()` with `polarisStyles` — it does not inherit the parent's."* An AI reads the same docs you did and walks into the same traps, so every gotcha you skip here is one the reader hits.
6. **End with an acceptance check** — the same visible end state the article ends on, so the tool can check its own work.
7. **Fence it with four backticks.** The prompt contains code fences; three backticks would break it.

Keep it short. A long prompt gets truncated when pasted.

## Hard rules

### Client-clean

The map repo is public. The source is a private client repo, and the transcript may hold real names, data, and credentials.

Write the general lesson only. No internal docs quoted, no product, component, or client names, no client file paths, no internal identifiers. Private commit SHAs are fine in *tickets*, never in a Drop.

Generalise the setup: *"a page with a lot of settings"* says everything *"AcmeCorp's bulk pricing config"* would, and reads better to a stranger. Grep the finished draft for client terms before handing it over.

### Quote errors exactly

Gotchas are what someone lands on from Google at 2am. Copy error text exactly. Never paraphrase it, rebuild it from memory, or make one up. If it was not captured, say so and ask Chirag to reproduce it. A missing error string blocks publish; a made-up one is worse than no Drop.

### Link rather than re-explain

In a war story, the docs cover the happy path better than we can — link the exact page and spend the words on what the docs leave out. In a tutorial, walking the reader through documented steps is fine.

Never guess a URL. Write `[link TK]` and flag it.

### Say who this is for

You cannot ask the reader anything, so state up front who should read on and who should leave. *"If your modal has never flaked, you don't need this."*

### End where the reader can see it worked

Every follow-along ends at something visible — a rendered result, a console line, a state change. Not "you should now have X." Instead: *"Click it five times; roughly one in five hangs."*

### Markdown only

beehiiv cannot store markdown — its content model is JSON blocks or raw HTML, and its block types include no code block. Markdown gets converted when Chirag pastes. Never write beehiiv's format, and never write to beehiiv.

If HTML is ever pre-rendered: only Shiki's inline-style output survives, because beehiiv strips `<style>` and `<link>` (so Prism and highlight.js arrive as grey text). Liquid probably won't highlight; TypeScript will. Don't promise highlighting you can't deliver.

## Output

Write `drops/NNN-slug.md`, plus `drops/NNN-slug/` for shots.

Section order for a follow-along Drop: prerequisites → what you're building → steps with shots inline → visible end state → gotchas → docs → implementation prompt → shot list. The prompt comes after the gotchas so a reader who jumps to it still gets them, since they are inside it.

Then report: the shape chosen and why, and anything blocking publish (missing error string, unverified links, uncaptured shots). Finally, say whether the draft is better than Chirag writing it himself. If it isn't, say so.
