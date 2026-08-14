---
drop: 006
status: draft
kind: Article
shape: tutorial
tags: [Hydrogen, Storefront API, Metafields, Performance]
teaser: |
  Shopify has nowhere to put a BlurHash. There is no image-level metafield —
  `MEDIA_IMAGE` is deprecated as a metafield owner and `PRODUCTIMAGE` never
  existed — so the one short string that describes an image cannot be stored on
  that image. You keep it on the product and key it back yourself, which turns
  out to be the shape for anything you derive per-image.
covers:
  - Where the hash actually goes, and why you key it by image ID rather than by position
  - Why `onLoad` never fires for an image the browser has already decoded
  - A placeholder that does not cause the layout shift it exists to prevent
  - Why a blurred canvas does nothing for your LCP, and what that means
blocked_on: encode half unverified (see gap note); shots uncaptured
written: 2026-08-13
shopify_api_version: 2024-10
verified_against: "@shopify/hydrogen 2024.10.0, react-blurhash 0.3.0, React 18, Remix 2.13.1 — the read half is distilled from a Hydrogen storefront that has run blur-up on its PDP in production since 2025-01-07. MEDIA_IMAGE deprecation confirmed against Admin GraphQL MetafieldOwnerType, 2026-08-13; react-blurhash client-only rendering confirmed from its README. The encode half (Step 2) and the fixes in Steps 4–5 have NOT been run."
---

# Blur-up your Hydrogen product images, when Shopify has nowhere to put the hash

Your product photos come from Shopify's CDN, and they arrive when they arrive. Until then the PDP shows an empty square where the product should be — the largest element on the page, blank, during exactly the moment a shopper is deciding whether to stay.

[BlurHash](https://github.com/woltapp/blurhash) solves this in about thirty characters. You encode an image once into a short string, ship that string inline with the page, and decode it into a blurred preview that holds the space until the real photo lands.

Shopify has nowhere to put that string.

There is no image-level metafield. `MEDIA_IMAGE` is listed as **deprecated** in `MetafieldOwnerType`, and there has never been a `PRODUCTIMAGE` owner. The one piece of data that describes an image cannot be stored on that image.

So you store it on the product and key it back to the image yourself. That is the actual subject of this article — blur-up is just the example that makes the problem concrete. The same shape holds for anything you derive per-image: a dominant colour, a focal point, a generated caption, a crop.

This is a follow-along. By the end you have a product metafield holding one hash per image, a lookup that resolves the right hash for the image on screen, and a placeholder that doesn't cause the layout shift it exists to prevent.

If your product images are small and your PDP's hero is cached and above the fold, you don't need this. If the image *is* the product — furniture, tile, apparel, art — read on.

## Before you start

- **A Hydrogen storefront rendering a PDP** with `<Image>` from `@shopify/hydrogen`. → [Shopify: Hydrogen](https://shopify.dev/docs/storefronts/headless/hydrogen)
- **A way to write product metafields from the Admin API.** The Storefront API reads metafields but cannot write them. → [Shopify: retrieve metafields with the Storefront API](https://shopify.dev/docs/storefronts/headless/building-with-the-storefront-api/products-collections/metafields)

## What you're building

1. **A product metafield** holding one hash per image, keyed by image ID.
2. **An encoder** that fills it, and re-fills it when a merchant swaps a photo.
3. **A placeholder** on the PDP that resolves the right hash and holds its own space.

## Step 1 — Put the metafield on the product, because the image can't have one

Create a definition with the `json` type, owner `PRODUCT`, and storefront access set to public read. Without that last part the field simply won't come back in your Storefront query — no error, just `null`.

```
namespace: custom
key:       blurhash
type:      json
owner:     PRODUCT
access:    storefront = PUBLIC_READ
```

You can create this in the admin under Settings → Custom data → Products, or with [`metafieldDefinitionCreate`](https://shopify.dev/docs/api/admin-graphql/latest/mutations/metafieldDefinitionCreate).

The value is an object keyed by the image's GID:

```json
{
  "gid://shopify/ProductImage/32109876543210": "LKO2?U%2Tw=w]~RBVZRi};RPxuwH",
  "gid://shopify/ProductImage/32109876543211": "L6Pj0^nO.AyE_3t7t7R**0o#DgR4"
}
```

**Key it by ID, not by position.** Merchants reorder images. An array indexed by position silently pairs every product photo with the wrong blur the first time someone drags a thumbnail.

A dozen images is well under a kilobyte, so this rides along with the product query for free.

<!-- SHOT 1 — CAPTURE: Shopify admin, Settings → Custom data → Products, the blurhash definition open, showing type JSON and the "Storefront API" access toggle enabled -->

## Step 2 — Encode the images

> **Gap — this step is not yet verified.** The storefront this article is drawn from consumes the metafield but does not produce it; the encoder lives somewhere else. The code below is written from the library docs, not from a run. Reproduce it before publishing.

BlurHash encodes from raw pixel data, so you need to decode the image first. Run this wherever you can reach the Admin API — a scheduled job, an app webhook on `products/update`, or a one-off backfill script.

```ts
import {encode} from 'blurhash';
import sharp from 'sharp';

async function hashImage(url: string) {
  const {data, info} = await sharp(await fetch(url).then((r) => r.arrayBuffer()))
    .raw()
    .ensureAlpha()
    .resize(32, 32, {fit: 'inside'})
    .toBuffer({resolveWithObject: true});

  return encode(new Uint8ClampedArray(data), info.width, info.height, 4, 3);
}
```

Two things that matter here. `ensureAlpha()` is not optional — `encode` expects four channels per pixel and throws on three. And you resize to something tiny first because the hash only carries 4×3 components anyway; feeding it a 3000px photo costs you seconds per image and changes the output not at all.

Then write the map back:

```ts
const map = Object.fromEntries(
  await Promise.all(
    product.images.map(async (image) => [image.id, await hashImage(image.url)]),
  ),
);

await admin.graphql(METAFIELDS_SET, {
  variables: {
    metafields: [
      {
        ownerId: product.id,
        namespace: 'custom',
        key: 'blurhash',
        type: 'json',
        value: JSON.stringify(map),
      },
    ],
  },
});
```

**Re-run this when images change.** A merchant swapping a photo gets a new image ID, which means no entry in the map, which means no placeholder. That degrades quietly to the behaviour you had before, which is the right failure — but it degrades permanently unless something re-encodes. A `products/update` webhook is the cheap version.

## Step 3 — Ask for it with the product

Alias the metafield in your existing product fragment. One field, one round trip, no extra request:

```graphql
fragment Product on Product {
  id
  title
  images(first: 10) {
    nodes {
      id
      url
      altText
      width
      height
    }
  }
  blurhash: metafield(namespace: "custom", key: "blurhash") {
    value
  }
}
```

`value` arrives as a **string** even though the type is `json`. You parse it yourself.

## Step 4 — Resolve the hash by exact ID

```ts
function useImageBlurhash(
  metafieldValue: string | undefined,
  imageId: string | undefined,
) {
  return useMemo(() => {
    if (!metafieldValue || !imageId) return undefined;
    try {
      const map = JSON.parse(metafieldValue) as Record<string, string>;
      return map[imageId];
    } catch {
      return undefined;
    }
  }, [metafieldValue, imageId]);
}
```

Three deliberate choices in nine lines.

**The `try/catch` is load-bearing.** This value is merchant-writable data coming back as an opaque string. A half-written metafield takes down your whole PDP with a parse error otherwise.

**Return `undefined`, not a default hash.** The tempting shortcut is one hardcoded fallback so there's always *something* to render. Don't: every product you haven't encoded then shows the same wrong colours, confidently. No placeholder is honest; a wrong placeholder is a bug that looks like a design decision.

**Look up by exact key.** If you store entries as delimiter-joined strings — `"<id>----<hash>"` — and find yours with `startsWith(image.id)`, you have a latent collision: an entry for `.../1234` matches a lookup for `.../123`. An object key is an exact match and the problem disappears.

## Step 5 — Stack the placeholder so it cannot shift

This is where blur-up usually goes wrong. If the placeholder and the image are both in normal flow, removing the placeholder moves the image — you've added layout shift to fix perceived load.

Position the placeholder absolutely, and give the container a fixed aspect ratio so it reserves the space before either one renders:

```tsx
function ProductImage({image, hash}: {image: ProductImage; hash?: string}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setLoaded(false);
    // onLoad never fires for an image the browser already has decoded,
    // so ask the element directly on mount and on every image change.
    const img = containerRef.current?.querySelector('img');
    if (img?.complete) setLoaded(true);
  }, [image.id]);

  return (
    <div ref={containerRef} className="relative overflow-hidden aspect-square">
      {hash && !loaded ? (
        <div className="absolute inset-0">
          <Blurhash
            hash={hash}
            width="100%"
            height="100%"
            resolutionX={32}
            resolutionY={32}
            punch={1}
          />
        </div>
      ) : null}

      <Image
        data={image}
        aspectRatio="1/1"
        sizes="(min-width: 45em) 50vw, 100vw"
        className="relative object-contain w-full h-full"
        onLoad={() => setLoaded(true)}
      />
    </div>
  );
}
```

The `useEffect` is the part people skip and then paper over. `onLoad` fires when the browser finishes fetching an image — but if the image is already in cache and complete by the time React mounts the element, that event has already happened and your handler never runs. The placeholder then sits there forever over a photo that loaded instantly, which is the worst outcome available.

The common workaround is a timer that force-clears the placeholder after a few seconds. That trades a permanent bug for a guaranteed delay on every cached view, and it makes slow images look *worse* — the blur vanishes on schedule whether or not the photo has arrived. Reading `img.complete` costs one line and is correct.

The container ref rather than a ref on `<Image>` is deliberate: it works whether or not the component forwards refs to the underlying `<img>`.

`aspectRatio` on Hydrogen's `<Image>` is what stops the shift on the image's own side — [the docs are explicit](https://shopify.dev/docs/api/hydrogen/latest/components/media/image) that it exists for that.

<!-- SHOT 2 — CAPTURE: PDP mid-load with network throttled to Slow 3G — the coloured blur filling the main image box, thumbnails already visible below -->

## Where you can see it worked

Open the PDP with DevTools, Network tab, throttling set to **Slow 3G**, and hard-reload.

The main image box fills with a blurred version of the product in roughly the colours of the real photo, immediately, and the photo fades in over it. Watch the layout: nothing below the image — title, price, buy button — moves at any point.

Then switch the throttle off and reload twice. On the second load the image is cached, `onLoad` never fires, and the blur must still disappear. That second reload is the one that catches the bug.

Finally, disable JavaScript and reload. **There is no blur at all** — and that's expected, not a regression. See the first gotcha.

<!-- SHOT 3 — CAPTURE: DevTools Performance or Network panel next to the PDP showing zero layout shift entries during image load; the throttling dropdown set to Slow 3G should be visible -->

## Gotchas

- **`react-blurhash` renders to a canvas on the client.** Nothing appears in your SSR HTML, so the placeholder does not exist until hydration. That means blur-up does **not** improve your LCP — it improves what a shopper sees after JS runs. If your PDP hero is your LCP element and you want a server-rendered placeholder, you need something that emits an actual `<img>` (a tiny inline data URI), not this.
- **There is no image-level metafield.** `MEDIA_IMAGE` is deprecated in `MetafieldOwnerType` and there is no `PRODUCTIMAGE` owner. Per-image data lives on the product, keyed by image ID, or it doesn't live anywhere.
- **The metafield won't come back without storefront access.** A definition without `access.storefront = PUBLIC_READ` returns `null` from the Storefront API with no error. This looks exactly like "the encoder didn't run".
- **`value` is a string, even for `json` metafields.** Parse it, and parse it inside a `try`.
- **Never prefix-match a GID.** `startsWith` on `gid://shopify/ProductImage/...` matches shorter IDs that are prefixes of longer ones. Use exact keys.
- **`onLoad` does not fire for an already-complete image.** Check `img.complete` on mount and on image change. A timeout that force-clears the placeholder is not a fix — it delays every cached view and clears the blur while slow images are still loading.
- **Don't let the placeholder participate in layout.** Absolutely position it inside an aspect-ratio container. A placeholder that pushes the image around has made the metric it was added to improve worse.
- **One shared fallback hash is worse than none.** Products you haven't encoded get confidently wrong colours. Render nothing instead.
- **Keying by array position breaks the first time a merchant reorders images.** Key by ID.
- **Don't eagerly preload every product image to warm the gallery.** A hidden block of `loading="eager"` images competes with the main photo for bandwidth on the exact request where you were trying to make it appear sooner. Preload the first image; lazy-load the rest.

## Docs

- BlurHash (algorithm and encoders) → https://github.com/woltapp/blurhash
- `react-blurhash` → https://github.com/woltapp/react-blurhash
- Hydrogen `<Image>` → https://shopify.dev/docs/api/hydrogen/latest/components/media/image
- Retrieve metafields with the Storefront API → https://shopify.dev/docs/storefronts/headless/building-with-the-storefront-api/products-collections/metafields
- Manage metafield definitions → https://shopify.dev/docs/apps/build/metafields/definitions
- `MetafieldOwnerType` → https://shopify.dev/docs/api/admin-graphql/latest/enums/MetafieldOwnerType
- Metafield storefront access controls → https://shopify.dev/docs/apps/build/custom-data/metafields/definitions/use-access-controls-metafields

## Implementation prompt

````
I have a Shopify Hydrogen storefront (Remix + TypeScript, @shopify/hydrogen 2024.10,
Storefront API 2024-10) with a product detail page that renders product images using the
<Image> component from @shopify/hydrogen. I also have Admin API access to the same store.
Check both prerequisites and set up anything missing before you start.

Build BlurHash placeholders for the PDP product images, in three parts:

A. A product metafield definition: namespace "custom", key "blurhash", type "json", owner
   PRODUCT, with storefront access set to PUBLIC_READ. Its value is a JSON object mapping
   each product image GID to that image's BlurHash string.

B. An encoder that runs against the Admin API: for each product, fetch each image, decode
   it to raw RGBA, encode a 4x3 BlurHash, and write the whole map to the metafield with
   metafieldsSet. Make it re-runnable and idempotent.

C. On the PDP: add the metafield to the existing product GraphQL fragment as an alias, a
   lookup that resolves the hash for the currently displayed image, and a placeholder that
   renders while the image loads.

Do not invent my product query, my PDP layout, my styling system, or my job scheduler —
use whatever the project already has.

Constraints — these are the traps:
- There is no image-level metafield in Shopify. MEDIA_IMAGE is deprecated as a
  MetafieldOwnerType. The data must live on the PRODUCT and be keyed by image ID.
- Key the map by image GID, never by array position. Merchants reorder images.
- Look the hash up by exact object key. Never use startsWith on a GID: an entry for
  .../1234 will match a lookup for .../123.
- A metafield definition without access.storefront = PUBLIC_READ returns null from the
  Storefront API with no error at all.
- The Storefront API returns metafield `value` as a string even when the type is json.
  Parse it inside a try/catch — it is merchant-writable data and a parse error would take
  down the whole page.
- When no hash resolves, render no placeholder. Do not fall back to a single shared hash.
- onLoad does NOT fire for an image that is already complete when React mounts it. Check
  img.complete in an effect on mount and whenever the displayed image changes. Do NOT use
  a setTimeout to force-clear the placeholder.
- The placeholder must be absolutely positioned inside a fixed aspect-ratio container, and
  the <Image> must set aspectRatio. If removing the placeholder moves the image, this has
  made layout shift worse than doing nothing.
- react-blurhash is client-only (canvas). Do not claim or assume it improves LCP.
- sharp's raw output needs ensureAlpha() — blurhash's encode() requires 4 channels and
  throws on 3. Resize to ~32px before encoding; a larger source changes nothing.

Acceptance check: with DevTools network throttling at Slow 3G, hard-reloading the PDP shows
a coloured blur filling the main image area before the photo arrives, and nothing below the
image moves during load. Reload a second time with throttling off — the image is now cached,
onLoad does not fire, and the placeholder must still disappear. Show me both loads.
````

## Shot list

- **SHOT 1** — Shopify admin, Settings → Custom data → Products, the `blurhash` definition open. Must show: type JSON, and the Storefront API access toggle enabled.
- **SHOT 2** — PDP mid-load, network throttled to Slow 3G. Must show: the coloured blur filling the main image box, with thumbnails already rendered below it so it reads as a real page.
- **SHOT 3** — DevTools showing no layout shift during image load, with the Slow 3G throttling dropdown visible in frame.
