# Stage environment

A single shared Fly app, `adrop-stage`, at https://adrop-stage.fly.dev. Use it
to verify a feature works on real infrastructure before it ships. Production
(`adrop`) deploys only via CI on push to `main` — never deploy to it locally.

## Deploying

```sh
flyctl deploy
```

That's it. The default `fly.toml` targets `adrop-stage`, and the deploy ships
whatever is in the working tree (including uncommitted changes). No CI
round-trip.

Stage is last-write-wins: whoever deploys last owns what's running. If you're
about to smoke test and someone may have deployed since, redeploy first.

The app scales to zero when idle — the first request after a quiet period
takes a few extra seconds while the machine starts. That's normal, not a
failure.

## Smoke testing

After deploying, verify in a real browser using the Playwright MCP tools
(`browser_navigate`, `browser_snapshot`, `browser_console_messages`,
`browser_take_screenshot`):

1. Navigate to https://adrop-stage.fly.dev — the page must render, not error.
2. Check the browser console for errors.
3. Exercise the specific feature you changed — navigate to its route, confirm
   the change is visibly live and looks right.
4. Screenshot the feature area as evidence.

Pass = homepage renders, no console errors, and the feature behaves as
intended.

## On failure

Fix the problem, redeploy, retest. If you can't fix it, stop and report what
you saw — include the screenshot and console output. Never push to `main` to
"fix" a stage failure; stage deploys come from the working tree, so nothing
here touches production.
