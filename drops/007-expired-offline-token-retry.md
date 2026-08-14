---
drop: 007
status: draft
kind: Article
shape: war-story
tags: [Remix, Admin API, Auth, Background jobs]
teaser: |
  An offline access token lives one hour, and every public app has to be on
  expiring tokens by January 2027. So background work will meet an expired token
  mid-run — and the 401 that comes back is not one error. It arrives in four
  different shapes. Three of them you should retry. The fourth is App Bridge's
  re-auth signal, and catching it breaks sign-in for every merchant you have,
  silently.
covers:
  - The four shapes a token failure arrives in, and how to tell them apart
  - Why the calling context is the discriminator, not the error class
  - A retry that was documented as sufficient, and the premise it got wrong
  - How to force an expired token on purpose, so you can test any of this
blocked_on: verbatim Shopify 401 response body (see gap note); the library's proactive-refresh window is unverified; shots uncaptured
written: 2026-08-13
shopify_api_version: 2025-04
verified_against: "@shopify/shopify-app-remix ^4.2.0, @shopify/shopify-app-session-storage-prisma ^9.0.0, @prisma/client ^6.2.1, @remix-run/node ^2.16.1 — distilled from a wrapper shipped in a production Shopify app, with both failures forced in-app by a two-scenario harness (past-dated session expiry; garbage access token) against an internal dev shop, May 2026. Token lifetimes and the Jan 1 2027 requirement confirmed against Shopify docs and changelog, 2026-08-13. The verbatim Shopify 401 response body was never captured."
---

# Your offline token expires mid-job, and the 401 arrives in four different shapes

An offline access token now lives **one hour**. Any background work that runs longer than that — a backfill, a nightly sync, a queue draining behind a webhook burst — will have a token expire underneath it, mid-run.

This is not a niche concern you can defer. Public apps created on or after **April 1, 2026** must already use expiring offline tokens, and **every** public app must be on them by **January 1, 2027**; after that, non-expiring tokens get authentication errors. → [Shopify changelog](https://shopify.dev/changelog/expiring-offline-access-tokens-required-for-all-public-apps-as-of-january-1-2027)

So you add a retry. Then you find out the 401 is not one error. It arrives in four different shapes, three of which you should retry and one of which will break your app if you so much as catch it.

This is the war story. If your app only ever calls the Admin API from inside a request that a merchant is waiting on, you don't need this — the library's re-auth already covers you. If anything in your app calls Shopify without a request behind it, read on.

## Before you start

- **A Shopify app using `@shopify/shopify-app-remix`** with session storage, calling the Admin API from background contexts via `unauthenticated.admin(shop)`. → [Shopify: unauthenticated](https://shopify.dev/docs/api/shopify-app-remix/v3/unauthenticated)
- **Familiarity with offline access tokens** — what they are and why background work uses them. → [Shopify: about offline access tokens](https://shopify.dev/docs/apps/build/authentication-authorization/access-tokens/offline-access-tokens)

## The learning

**Token expiry does not arrive the way throttling does.**

A throttled call comes back as a perfectly successful HTTP response with an error *inside the body*:

```ts
const data = await response.json();
const isThrottled = data.errors?.some((e) => e.extensions?.code === 'THROTTLED');
```

That is the shape most retry wrappers are built around, because throttling is the thing everyone hits first. Token expiry is a **thrown error**. There is no response to parse. A wrapper that only inspects `data.errors` cannot see it at all — the throw sails straight past the retry loop and out to your job runner.

That much is findable. What isn't documented anywhere is that the throw has four different shapes, and telling them apart is the whole problem.

## Shape 1 — the 401 you're told about

The documented case. The client from `unauthenticated.admin(shop)` throws an `HttpResponseError` carrying a 401.

The trap is in how you detect it:

```ts
const isHttpError401 =
  !!err &&
  typeof err === 'object' &&
  'response' in err &&
  (err as {response?: {code?: number}}).response?.code === 401;
```

That looks like something you'd write to avoid a type import. It isn't. `HttpResponseError` lives in `@shopify/shopify-api` — a **transitive** dependency pulled in by `@shopify/shopify-app-remix`, not something in your `package.json`. Reaching for `instanceof HttpResponseError` means importing from a package you don't declare, which breaks the moment the dependency tree shifts under you. Duck-typing the shape is the stable option.

Note it is `response.code`, not `response.status`.

## Shapes 2 and 3 — the bare Response, and the 500 that isn't a 500

Then two undocumented ones show up in the logs.

Sometimes the SDK throws a **bare `Response` with status 401** instead of an `HttpResponseError`. Same underlying problem, completely different object.

And sometimes it throws a **`Response` with status 500, an empty URL, and an empty body** — synthesized locally when an offline-token refresh fails silently. Nothing failed on Shopify's side; there was never a request. It looks exactly like a server error, and if you treat 500 as "Shopify is having a bad day, back off and retry the same client", you retry forever against a token that will never work.

The tell is the empty URL:

```ts
const isBareResponse401 = !!shop && err instanceof Response && err.status === 401;
const isSdkSynthesized500 = !!shop && err instanceof Response && err.status === 500;
```

Both get the same treatment as shape 1: throw the client away and re-resolve.

## The one you must never catch

Here is the shape that will cost you an outage if you get it wrong.

A **request-context** client — the one from `authenticate.admin(request)` — also throws a `Response` when its token is bad. But that `Response` is not an error. It is the library's re-auth signal, the thing App Bridge catches to run the re-authentication flow.

Catch it, and re-auth silently stops working for every merchant in your app.

So the very first line of the catch block is not a retry decision. It is a refusal:

```ts
if (admin && err instanceof Response) throw err;
```

**The discriminator is the calling context, not the error class.** A thrown `Response` in a background context is an opaque token failure worth retrying. The identical object in a request context is control flow that belongs to the library. Nothing about the object tells you which — only knowing whether you hold an `admin` or a `shop` does.

That is the real lesson of this Drop, and it generalises: a shared wrapper used from both contexts has to know which one it is in, because the same throw means two opposite things.

## The part that cost me the most: one retry wasn't enough

The first version retried exactly once, and the reasoning was written down in an architecture decision record at the time:

> A single re-resolve. A second re-resolve would read the same session-storage row and so cannot yield a different token.

That is wrong, and it took three days and a pile of logging to find out. The retry budget went to **two** re-resolves, three attempts total.

The reasoning failed on its premise: *"the same session-storage row"* is not a stable thing. A shop can have **more than one** offline session row, and a concurrent refresh writes a *new* row with a later expiry rather than updating in place. The diagnostics added afterwards say so directly — the snapshot picks a winner rather than reading "the" row:

```ts
const row = rows.reduce((a, b) =>
  (b.expires?.getTime() ?? 0) > (a.expires?.getTime() ?? 0) ? b : a,
);
```

That code exists because `rows` is plural.

The same round of diagnostics started counting **concurrent client resolutions per shop**, which is the other half of the picture: several jobs for one shop hitting an expired token at the same moment all try to re-resolve at once.

> **Inference, not fact.** The commit that raised the limit gives no reason. The concurrency explanation is my reading of the diagnostics that were added around it — the multi-row snapshot and the in-flight resolve counter. It fits, but nobody wrote it down. If you hit this, measure before you copy the number 2.

## The fix

Four structural decisions, and each one is load-bearing.

**Resolve the client lazily, inside the try.** The obvious version resolves the admin client first, then wraps only the GraphQL call. But `unauthenticated.admin(shop)` validates the token eagerly and can throw on its own — so resolution has to sit inside the same try that protects the call, or the failure you most care about escapes the retry entirely.

**Two retry axes, two counters, never shared.** Extract the throttle loop into an inner function and wrap it with the token retry. A re-resolved client should start with a *fresh* throttle budget; if the counters interleave, a call that was throttled twice and then hit an expired token has already spent its retries.

```ts
async function runThrottleLoop(client) {
  for (let attempt = 0; attempt <= THROTTLE_MAX_RETRIES; attempt++) {
    // ... the THROTTLED check, the backoff
  }
}

let client = admin ?? null;
for (let attempt = 0; attempt <= UNAUTHORIZED_MAX_RETRIES; attempt++) {
  try {
    if (!client) client = await resolveShopClient(shop);
    return await runThrottleLoop(client);
  } catch (err) {
    if (admin && err instanceof Response) throw err;
    if (!isTokenFailure(err) || !shop) throw err;
    client = null;
  }
}
```

**`client = null` is the retry.** Not re-calling `.graphql()` — discarding the client so the next pass re-reads session storage and picks up whatever a refresh or a concurrent process has written.

**Import `unauthenticated` dynamically.** A static top-level import closes a cycle: your app's Shopify entry point imports your services, and your services import this wrapper.

```ts
async function resolveShopClient(shop: string) {
  const {unauthenticated} = await import('app/shopify.server');
  return (await unauthenticated.admin(shop)).admin;
}
```

## How to actually test this

You cannot wait an hour for a token to expire on a hunch, and there's no admin button for "break my token". Forcing it is the only way to know any of the above is real, and it's the part of this work I'd have wanted handed to me.

Build a throwaway route, gate it to a shop you own, and drive two scenarios:

- **`expired-session`** — past-date the `expires` column on the offline session row. Exercises the SDK's refresh path.
- **`invalid-token`** — overwrite `accessToken` with garbage. Exercises a real Shopify 401, with a real response body.

Snapshot the row first, mutate, run the call through your wrapper, and **restore the row in a `finally`** so a thrown error doesn't leave the shop broken.

```ts
export const loader = async ({request}: LoaderFunctionArgs) => {
  const {session} = await authenticate.admin(request);
  if (!isInternalShop(session.shop)) throw new Response('Not found', {status: 404});
  return {shop: session.shop};
};
```

The 404 matters. This route rewrites auth rows on demand; it must not exist for anyone else, and a 404 tells a prober nothing.

Delete the harness when you're done. It is a loaded gun in your route table.

<!-- SHOT 1 — CAPTURE: the throwaway tools page in the embedded admin, scenario dropdown open showing "expired-session" and "invalid-token", Run button visible -->

## Where you can see it worked

Run the `invalid-token` scenario and watch the server console. The wrapper announces every `Response` that leaks out of the SDK, then announces the re-resolve:

```
[graphqlWithThrottleRetry] Response 500  for shop <shop>.myshopify.com (url=(none), attempt 1/3, retryable=true)
[graphqlWithThrottleRetry] 401 for shop <shop>.myshopify.com — re-resolving offline admin client (retry 1/2)
```

`url=(none)` is the synthesized-500 tell from shape 3, visible in a log line rather than inferred from a stack trace.

Then the call succeeds on the retry and your job carries on. Before the fix, the same scenario ends with the throw escaping into the job runner and the run marked failed.

> **Gap — the Shopify 401 body was never captured.** The `invalid-token` scenario produces a real 401 with a real body from Shopify, and nobody wrote it down. That body is the string someone will paste into Google at 2am, so it belongs in this article. Re-run the harness and capture it before publishing.

<!-- SHOT 2 — CAPTURE: server console showing the full retry sequence for the invalid-token scenario — the Response line, the re-resolve line, and the successful result after it -->

## Stop it coming back

The retry branch is **dead code until the call sites cooperate.** It only runs on the `shop` path, so as long as every caller passes an `admin` client it never fires — the code is written, reviewed, merged, and does nothing. That's a genuinely dangerous state: it reads as done.

Two things keep it honest.

Migrate background entry points — scheduled jobs, webhooks, app-proxy routes — to pass `{ shop }` rather than a pre-resolved `admin`. Then the wrapper owns client resolution, which is the only way it can throw a bad client away.

Then make the boundary a lint rule rather than a habit. An ESLint `no-restricted-syntax` rule that forbids the background-context shape inside admin-dashboard routes stops the reverse mistake — a request-context route passing `{ shop }`, quietly opting out of App Bridge re-auth.

## Gotchas

- **Offline access tokens live one hour.** Any job that runs longer than that will see a token expire mid-run. The 90-day figure people remember is the *refresh* token.
- **Expiry is a thrown error; throttling is a response body.** A retry wrapper built around `data.errors` cannot see token expiry at all.
- **Never catch a thrown `Response` in a request context.** It is App Bridge's re-auth signal. Intercepting it breaks re-auth for every merchant, and nothing will tell you.
- **The context is the discriminator, not the error class.** The same thrown `Response` means "retry me" from a job and "hands off" from a loader.
- **Don't use `instanceof HttpResponseError`.** That class is in `@shopify/shopify-api`, a transitive dependency. Duck-type `response.code === 401` — and note it's `code`, not `status`.
- **A bare 500 with an empty URL is not a Shopify outage.** It's synthesized locally when a refresh fails. Retrying the same client against it loops forever.
- **Resolve the client inside the try.** `unauthenticated.admin(shop)` can throw during its own eager token validation, and that throw needs the same protection as the call.
- **Give the throttle loop and the token retry separate counters.** Sharing one budget means a throttled-then-expired call runs out of retries early.
- **A shop can have more than one offline session row.** A concurrent refresh writes a new row rather than updating in place, so "re-read the row" is not a well-defined operation.
- **A retry branch on a code path nobody uses is dead code that looks finished.** If you add one, check something actually reaches it.

## Docs

- Expiring offline access tokens required for all public apps → https://shopify.dev/changelog/expiring-offline-access-tokens-required-for-all-public-apps-as-of-january-1-2027
- Offline access tokens now support expiry and refresh → https://shopify.dev/changelog/offline-access-tokens-now-support-expiry-and-refresh
- About offline access tokens → https://shopify.dev/docs/apps/build/authentication-authorization/access-tokens/offline-access-tokens
- `@shopify/shopify-app-remix` — unauthenticated → https://shopify.dev/docs/api/shopify-app-remix/v3/unauthenticated
- Admin API rate limits (query cost and `throttleStatus`) → https://shopify.dev/docs/api/usage/rate-limits

## Implementation prompt

````
I have a Shopify app built with Remix and @shopify/shopify-app-remix v4, using session
storage (Prisma) for offline sessions, and I call the Admin GraphQL API from background
contexts — scheduled jobs, webhook handlers, and app-proxy routes — as well as from
admin-dashboard loaders and actions. Check these prerequisites and set up anything missing
before you start.

Build one shared Admin GraphQL wrapper that survives an expired offline access token.

The wrapper takes EITHER a request-context `admin` client OR a `shop` domain, never both.
It must retry on two independent axes: THROTTLED responses, and offline-token failures.

Do not invent my GraphQL operations, my job runner, my session schema, or my logging stack —
use whatever the project already has.

Constraints — these are the traps, and every one of them cost real time:
- Token expiry is a THROWN error, not a `data.errors` entry. Throttling is the opposite.
  Handle them in different places.
- FIRST LINE of the catch: if a request-context (`admin`) client threw a `Response`, re-throw
  it untouched. That is App Bridge's re-auth signal, not an error. Catching it silently
  breaks re-auth for every merchant.
- The calling context is the discriminator, not the error class. The same thrown `Response`
  is retryable from a `shop` context and must not be touched in an `admin` context.
- Detect the 401 by duck-typing `err.response.code === 401`. Do NOT use
  `instanceof HttpResponseError` — that class lives in the transitive dependency
  @shopify/shopify-api, not in package.json. It is `.code`, not `.status`.
- On the shop path, also treat a bare `Response` with status 401, and a bare `Response`
  with status 500 and an empty url/body, as the same token failure. The 500 is synthesized
  locally when a refresh fails silently — it is NOT a Shopify outage, and retrying the same
  client against it never succeeds.
- Resolve the admin client lazily INSIDE the try block. `unauthenticated.admin(shop)`
  validates eagerly and can throw by itself; that throw needs the same retry protection.
- Retrying means discarding the client (set it to null) so the next attempt re-reads session
  storage. Re-calling .graphql() on the same client cannot work.
- Extract the throttle loop into an inner function so the token retry wraps it. The two
  retry budgets must never share a counter.
- Import `unauthenticated` with a dynamic `await import(...)` inside the resolve helper — a
  static top-level import closes a circular dependency with the app's Shopify entry point.
- Add an ESLint no-restricted-syntax rule forbidding the `{ shop }` call shape inside
  admin-dashboard routes, so nobody accidentally opts a request-context route out of re-auth.

Also build a throwaway test route, gated so it 404s for any shop but one I nominate, that
forces two scenarios against the offline session row: past-date `expires`, and replace
`accessToken` with garbage. Snapshot the row before, restore it in a `finally`, and log what
the wrapper did on each attempt.

Acceptance check: with the harness, the garbage-token scenario must log the caught failure,
log a re-resolve, and then complete successfully — and the session row must be back to its
original values afterwards even if the call throws. Separately, prove a `Response` thrown in
an admin-dashboard loader still reaches App Bridge untouched.
````

## Shot list

- **SHOT 1** — the throwaway tools page in the embedded admin. Must show: the scenario dropdown open with `expired-session` and `invalid-token` both visible, and the Run button.
- **SHOT 2** — server console for the `invalid-token` run. Must show: the `Response …` line including `url=(none)`, the re-resolve line with its retry counter, and a successful result after them.
- **SHOT 3** *(only if the gap is closed)* — the verbatim Shopify 401 response body from the `invalid-token` scenario, as a console/terminal capture. This is the searchable string; without it the Drop ships without its best hook.
