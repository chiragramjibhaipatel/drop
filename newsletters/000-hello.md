---
issue: 000
status: draft
written: 2026-08-03
subject: The docs cover the happy path. I write the rest.
preview: What this is, and what's coming.
---

<!--
Alternate subjects, if the first one reads too clever on the day:
  - What you just signed up for
  - Starting something: Shopify work, written down
Preview text is the line under the subject in the inbox. Don't leave it to beehiiv.
-->

# Hello — here's what you signed up for

I'm Chirag. I work across the whole of Shopify — Liquid themes, apps, checkout extensions, Remix storefronts. This is where I write down what production teaches me.

The unit is a **Drop: one learning, taken from real work, client left out.** Not a roundup, not Shopify news, not a list of links. One thing I got wrong or figured out, written so you can skip the part where I got it wrong.

## Why

Shopify's docs are good, and they own the happy path. I'm not going to compete there, and I'd lose if I tried.

What they don't have is the hour lost to the thing that should have worked — the error string that returns nothing useful on Google, the component that crashes only when it's nested, the section that renders fine in the editor and empty on the live store.

That gap is worse on the theme side, not better. An app failure at least gives you a stack trace. A theme failure is usually silent: it renders wrong, on one template, for one merchant, and nothing tells you why.

The rule I hold myself to: **if a write-up could have been produced without doing the work, it isn't a Drop and I won't send it.** No summarising the docs back at you.

## What's coming

No dates, because I'd only be guessing. This is the shape of it:

- **Theme Drops.** Liquid, sections and blocks, metafields and metaobjects, the theme editor's schema, and performance on a real storefront rather than a lab.
- **App Drops.** App Bridge, the Admin API, checkout extensions — and the parts of embedded-app development that behave differently in production than they do in the docs.
- **Two shapes, both useful.** Tutorials you follow to a working thing, and war stories: here's what broke, here's what it cost me, here's the fix.
- **A paste-ready prompt at the end of each one.** Hand it to Claude Code, Cursor, whatever you use. It's worth pasting for one reason: it carries the constraints. Ask any AI to build one of these cold and it writes the version that hits every gotcha, because it's reading the same docs that don't mention them.
- **One-minute videos.** Some of this is faster to watch than to read.
- **The site itself.** Built in public, on a stack that isn't finished either — more on that below.

I'd rather send something worth reading occasionally than something forgettable on a schedule. Expect a real gap between issues sometimes.

## The site is up, and openly unfinished

Everything lands at **[adrop.in](https://adrop.in)**. It's live now and it is not finished — rough edges, missing screenshots, Drops that get edited under you after you've read them. I'd rather have it out and imperfect than polished in six months.

It also runs on **Remix 3 beta**, which almost nobody has shipped a real site on yet. That's already turning into its own material: what breaks, what's missing, what I've had to build by hand. Those write-ups land here too — building the thing in public is part of the point, not a detour from it.

Small thing while you're there: the palette switcher in the corner has six themes. Pick whichever offends you least.

## One thing, if you have thirty seconds

Hit reply and tell me what you're stuck on right now — the Shopify thing that's been open in a tab for three days. **Themes or apps, both are useful to me.**

I read every reply. Right now I'm picking topics from my own work, which is a sample size of one, so knowing which side of the fence you sit on is genuinely the most useful thing you could tell me.

Thanks for being here this early.

— Chirag
[adrop.in](https://adrop.in) · [chirag@adrop.in](mailto:chirag@adrop.in)
