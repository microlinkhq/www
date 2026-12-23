---
name: use-case-landing
description: Create or improve use-case landing pages under src/pages/use-cases/ from the UseCaseStory module.
---

# Use Case Landing Pages

Build a use-case page under `src/pages/use-cases/` and register it so it shows up on the
`/use-cases` listing.

A use case is **not** a testimonial and **not** a competitor comparison. It is a practical,
copy-pasteable recipe for getting more out of Microlink — usually **paired with another API**
(Magnific, an LLM, a storage provider, etc.). The first one shipped is
`src/pages/use-cases/upscale-extracted-images.js` (Microlink + Magnific). Mirror it.

The goal is a repo-native page that:

- reuses the `UseCaseStory` module so it stays visually identical to the listing and to other
  use-case pages
- is named after the **topic**, never the partner brand
- shows **real, verified** partner API code (no invented field names)
- uses the **real** partner logo, not a placeholder
- stays honest about *when the use case makes sense and when it doesn't*

## Two kinds of use case

- **Partner recipe** (this document): a hand-composed page such as
  `upscale-extracted-images.js`, pairing Microlink with another API.
- **Intent landing**: a data-driven page under a vertical hub
  (`/use-cases/website-screenshot/<intent>`) that solves one search intent with one
  Microlink product. Author those from `references/intent-landing.md`; they share the
  registry, the hub grid and the `MoreUseCases` grid with partner recipes.

## Architecture: read this first

Customer stories and use cases share the `/use-cases` route and folder. A use case is a
recipe (no testimonial). A customer story is a testimonial-led page built with the separate
`customer-story` skill. The old `/customers` URLs redirect to `/use-cases/customers`.

- **Shared module:** `src/components/patterns/UseCaseStory/` is a barrel. It re-exports the
  accent-agnostic primitives from `CustomerStory` (`Section`, `SectionInner`, `Caption`,
  `Figure`, `FigureImage`, `Eyebrow`, `StoryTag`, `WhyCard`), `DashedGridOverlay`, and the
  use-case parts (`ACCENT`, `USE_CASES`, `MoreUseCases` and more). **Never redefine these
  locally. Never edit the `CustomerStory` files.**
- **The bottom CTA is `StoryCallToAction`** from `components/patterns/CallToAction/story`.
- **The listing is data-driven.** `src/pages/use-cases/index.js` renders a customer hero and
  logo bar (from `CUSTOMERS`), then `UseCaseGroups`: tabs for all use cases, customer
  stories, each vertical, industries and partner recipes. Adding a use case = one registry
  entry + one page file. **You do not edit `index.js`.**
- **`MoreUseCases`** shows the `slugs` you pass, else same-vertical entries when there are at
  least two, else the first six entries. It renders nothing when that list has fewer than two.

## Read First

Before planning or editing, read in order:

1. `src/components/patterns/UseCaseStory/index.js`: barrel exports.
2. `src/pages/use-cases/upscale-extracted-images.js`: the reference partner recipe. Mirror it.
3. `src/components/patterns/UseCaseStory/use-cases.js`: the registry and its helpers.
4. `.cursor/skills/use-case-landing/references/page-template.md`: the page template with `{{TOKEN}}` placeholders.
5. `.cursor/skills/use-case-landing/references/module-and-registry.md`: the module map and the registry shape.
6. `.cursor/skills/use-case-landing/references/partner-api-verification.md`: how to verify a partner API before writing any code block.
7. `.cursor/skills/use-case-landing/references/intent-landing.md`: the data-driven intent landings.
8. `AGENTS.md`: repo conventions.

## Naming — topic, not brand

The slug and page must describe **what the developer accomplishes**, never the partner's brand.

- Good: `upscale-extracted-images`, `summarize-any-url`, `archive-pages-to-storage`.
- Bad: `magnific`, `openai`, `s3`.

The partner brand still appears in the **content** (the combo name `Microlink + <Partner>`, the
logo, the inline link) and in the **asset filename** (`/images/use-cases/<partner>.svg`) — just
not in the slug, the route, the component name, or the `Head` title.

Compute the slug from the topic, then verify no collision in `src/pages/use-cases/`.

## Core Rules

Non-negotiable:

- Buttons follow `AGENTS.md` › Buttons. `StoryCallToAction` renders the only button. Use `ArrowLink` for every other action. `test/integration/button-usage.js` checks variants, sign-up buttons and labels.
- **Accent is always blue.** Import `ACCENT` from the module; never define it locally, never pass
  a different accent.
- **No testimonial, no quote, no person.** Use cases are recipes, not endorsements. There is no
  `Testimonial` on these pages.
- **Code blocks, not a flow diagram.** Replace the customer-story `FlowDiagram` with
  `CodeEditor` blocks (see template). Snippets must reflect the **real** partner API.
- **Verify the partner API before writing code.** Never invent endpoints, auth headers, request
  fields, response shapes, or status values. Follow `references/partner-api-verification.md`.
- **Use the real partner logo.** Never ship a hand-drawn placeholder. See "Partner logo" below.
- **Set real image dimensions** (`width`/`height`) on `FigureImage` to avoid layout shift.
- **Inline partner link goes in the top "What it does" paragraph** (anchor text = the partner
  name), using the `InlineLink` styled anchor with `target='_blank' rel='noopener'` — not the
  repo `Link` component.
- **"Learn more" lists Microlink links first, partner links after.** Internal Microlink links
  (e.g. `/metadata`, `/docs`) stay in-tab; external partner links open in a new tab. The
  `ResourceLink` helper handles this via `href.startsWith('http')`.
- **Never run Prettier or any formatter.** Lint only with `npx standard src/pages/use-cases/<slug>.js`.
- **Never add a `TODO` to production copy.** If a fact is important but unverified, stop and ask.

## Partner logo

Get the genuine brand mark, then clean it:

1. Fetch the partner homepage and read the `<link rel="icon" ... type="image/svg+xml">` href
   (brands usually host an SVG favicon on their CDN, e.g. `media.<partner>.com/.../favicon.svg`).
2. Download that SVG.
3. Strip any generator `<metadata>` block; keep only the real `<rect>`/`<path>` shapes. Add
   `role="img" aria-label="<Partner>"`.
4. Save to `static/images/use-cases/<partner>.svg` and reference it as
   `/images/use-cases/<partner>.svg`.

If no SVG mark exists, ask the user for the asset instead of inventing one.

## Section order (individual page)

```text
Hero        (partner logo + "Microlink + <Partner>", h1 = topic, intro paragraph, ArrowLink CTA to a Microlink product)
WhatItDoes  (FigureImage screenshot, Eyebrow "What it does", h2, paragraphs WITH the inline partner link)
WhyItWorks  (Eyebrow "Why it works", h2, lead paragraph, then 3× WhyCard each followed by a prose UseCaseItem — box/text/box/text/box/text)
HowItWorks  (Eyebrow "How it works", h2, intro, Figure with 1–2 CodeBlock components)
LearnMore   (Eyebrow "Learn more", h2 "Docs and resources", ResourceLink list: Microlink links first, partner links after)
StoryCallToAction (shared; cta, headlinePrefix, headlineAccent, body, href to a Microlink product, label)
MoreUseCases (shared; accent + currentSlug === this page's slug)
```

There is **no** `CustomerThanks` (that is customer-story only). The individual page hero is
left-aligned (logo + name).

## CTA routing

The hero CTA, the `StoryCallToAction` link, and the first "Learn more" link should point at the
Microlink product the use case actually uses:

- extracts the page's image / metadata → `/metadata`
- screenshots / renders the page → `/screenshot`
- PDF of the page → `/pdf`
- link preview card → `/link-preview`
- oEmbed or embedded media → `/embed`

The Magnific reference page uses `/metadata` because it extracts the main image. Pick the
product that matches the recipe and confirm with the user.

## Registry

A partner recipe is one entry in `PARTNER_RECIPES` in
`src/components/patterns/UseCaseStory/use-cases.js`:

```js
{
  slug: '<topic-slug>',                 // NOT the brand. Matches the page filename.
  name: 'Microlink + <Partner>',        // combo name shown in cards
  cta: '<card link label>',             // unique across all use cases and industries
  partner: '<Partner>',
  partnerUrl: 'https://<partner>.com',
  blurb: '<one sentence, what the dev gets>',
  icon: '/images/use-cases/<partner>.svg',
  category: '<Microlink product> + <partner capability>'
}
```

A partner recipe has no `vertical`. Intent landings live in
`registry/<vertical>.js` instead (see `references/intent-landing.md`). The cards read
`name`, `blurb` and `cta`.

## Footer and nav

`/use-cases` is already linked from the footer's **Resources** column and the top-nav
**Resources** menu. Use-case pages do **not** get their own footer or nav entries.

## Workflow

Ask one question at a time, like the customer-story skill:

1. **Topic + partner** — derive a topic-based slug; verify no collision in `src/pages/use-cases/`.
2. **Partner URL + Microlink product used** — drives CTA routing and the Microlink "Learn more"
   links. WebFetch the partner homepage for positioning and the logo.
3. **Partner API verification** — if the page shows code, follow
   `references/partner-api-verification.md`. Confirm endpoint, auth header, request fields,
   response shape, status values, and the output field. Adjust the snippets to the real schema.
4. **Assets** — download + clean the real partner logo; get the screenshot
   (`/images/use-cases/<name>.png`) and record its pixel dimensions for `FigureImage`.
5. **Content** — hero copy, "What it does" (with the inline partner link + an honest *when it
   makes sense / when it doesn't* angle woven through "Why it works"), the 1–2 code blocks, and
   the "Learn more" links.
6. **Registry** — append the entry to `PARTNER_RECIPES` in `use-cases.js`.
7. **Summary** — show every value and wait for explicit confirmation before writing.
8. **Write** — generate the page from `references/page-template.md`, replacing all `{{TOKENS}}`.

## Verification

1. `npx standard src/pages/use-cases/<slug>.js src/components/patterns/UseCaseStory/use-cases.js`: fix until clean.
2. `npx vitest --no-watch --project integration use-cases typography-overrides button-usage em-dash-copy no-titleize`.
3. Grep for `{{` — no placeholders left.
4. `node --check` the code snippets (write them to a temp `.mjs`) — confirm valid JS.
5. Confirm the section order matches the canonical list.
6. Confirm `MoreUseCases currentSlug` equals the page slug, and the registry slug matches the filename.
7. Confirm the partner logo file exists at `static/images/use-cases/<partner>.svg` and the
   screenshot exists with matching `width`/`height`.
8. Confirm the slug/route/component name/`Head` title contain **no** partner brand.

## Lint style notes

- `standard` enforces `jsx-quotes` as prefer-single: use single quotes for JSX string
  attributes **unless** the string contains an apostrophe (then use double quotes).
- The `CodeEditor` runs snippets through the repo's runtime `prettier` (no semicolons, single
  quotes) and through `template()` (a no-op unless the code literally contains `demolinks.`), so
  write valid JS and it renders fine. Never run a formatter on the source file yourself.
- Never use `<code css={theme({...})}>` — the repo's `css` transform throws on `<code>`. Use
  `<b>` or a styled component.

## Updating an existing use-case page

Read the file, re-verify the partner API and pricing/positioning, fix inaccuracies first, then
improve copy. Re-lint. Do not restructure without a reason.
