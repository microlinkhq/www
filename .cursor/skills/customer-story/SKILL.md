---
name: customer-story
description: Scaffold a customer story page under src/pages/use-cases/customers/ from the CustomerStory module.
---

# Customer Story

Build a customer page at `src/pages/use-cases/customers/<slug>.js` (route `/use-cases/customers/<slug>`).

> Customer stories live under `src/pages/use-cases/customers/`. They use the
> **CustomerStory** parts (testimonial, flow diagram, thanks section). Use-case recipes use
> the **UseCaseStory** module (see the `use-case-landing` skill). `/use-cases` shows a
> "Customer stories" tab after the "All" tab, and `/use-cases/customers` lists them all. Build
> links with `customerPath(slug)` from `customers.js`, never by hand.

## Read first

1. `src/pages/use-cases/customers/handinger.js`: the page to copy.
2. `.cursor/skills/customer-story/references/template.md`: what to change in the copy.
3. `.cursor/skills/customer-story/references/cta-routing.md`: use case to CTA href.

## Shared parts

All of them live in `src/components/patterns/CustomerStory/`. Import each one from its own
file, as `handinger.js` does. Never redefine them in a page.

| Import | From | Props and notes |
|---|---|---|
| `ACCENT`, `getCustomer` | `customers` | `ACCENT` is the only accent. `getCustomer(slug)` returns the registry entry. |
| `CustomerLanding` | `CustomerLanding` | `customer`, `callToAction`, `thanks`, `children`. Renders the layout, the grid background, the bottom CTA and `MoreCustomers`. |
| `CustomerHero` | `CustomerHero` | `customer`, `title` (the `h1`), `href`, `linkLabel`, `children` (intro). Shows the logo and name. |
| `CustomerAbout` | `CustomerAbout` | `customer`, `website`, `image` (`src`, `alt`, `width`, `height`, `maxWidth`), `title`, `quote`, `children`. Optional `quoteMaxWidth`, `eyebrowSpacing`, `visitSpacing`. Renders the image, the site link and the testimonial. |
| `CustomerUsage` | `CustomerUsage` | `title`, `children`. Optional `spacing`. |
| `FlowDiagram` | `FlowDiagram` | `accent`, `nodes` (`{ label, sub, active }`). |
| `Figure`, `FigureImage` | `primitives` | Screenshots inside `CustomerUsage`. |
| `CustomerReasons` | `CustomerReasons` | `title`, `reasons` (`{ kicker, title, body }`), `children` (lead). Optional `spacing`. |
| `CustomerThanks` | `CustomerThanks` | `customer`, `website`, `logo` (`src`, `width`, `height`, optional `displayHeight`), `purpose`. Optional `textStyle`. |

`callToAction` takes `headlinePrefix`, `headlineAccent`, `body`, `href` and `label`. The
heading reads `<headlinePrefix> <headlineAccent>?`, so write it as a question. The primary
button is the sign-up button and is added for you. `href` and `label` render as a link under it.

## Typography

- The `h1` and section titles come from the shared parts. Do not restyle their size.
- Paragraphs: `<Text as='p'>` with no size override.

## CUSTOMERS registry

When adding a customer, append to `src/components/patterns/CustomerStory/customers.js`:

```js
{
  slug: '<slug>',
  name: '<name>',
  blurb: '<~10 words, period>',
  icon: '/images/clients/<icon>',
  category: '<product> API',
  quote: '<short quote for index page>',
  author: '<name>',
  role: '<role>',
  avatar: '/images/clients/<avatar>.jpeg',
  initials: '<XX>'
}
```

`icon` must be a PNG or SVG file. The share card embeds it, and
`test/integration/use-cases/og-image.js` checks it.

Also add this redirect to `vercel.json`. `test/integration/use-cases/registry.js` requires
one for every customer:

```json
{ "source": "/use-cases/<slug>", "destination": "/use-cases/customers/<slug>" }
```

The `/use-cases` listing (`src/pages/use-cases/index.js`) is data-driven over
`CUSTOMERS` — the rotating hero, the "Trusted by innovative companies" logo bar, the
"Customer stories" tab and the `/use-cases/customers` hub all map over it. Appending here is
enough; **you do not edit `index.js` per customer.** The cards link to
`/use-cases/customers/<slug>` through `customerPath(slug)`.

## Hard rules

- Buttons follow `AGENTS.md` › Buttons. The shared parts render the only button.
- Never invent customer claims, metrics, or features. If the website doesn't say it, ask.
- Never use `pink`/`secondary`/`pinky`/`pinkest` accent. It is reserved for feature pages.
- No em dash in page copy.
- External links to customer sites: use `<Text as='a' target='_blank' rel='noopener'>`, NOT the repo `Link` component (it adds `noreferrer`, which removes the backlink value). `CustomerAbout` and `CustomerThanks` already do this.
- Hero `linkLabel` format: `See how to integrate <product>`. It must differ from `callToAction.label`.
- Head title format: `<name>: <use case>`. No brand suffix, `Meta` appends ` — Microlink`.
- Head has no `image` prop. The share card is generated at build time.
- Never run prettier. Lint with `npx standard src/pages/use-cases/customers/<slug>.js`.

## Workflow

Ask one question at a time:

1. **Customer name**: compute the slug, check it does not collide with a file in `src/pages/use-cases/customers/` or with a use-case route.
2. **Website URL**: WebFetch the homepage and key pages. Build factual notes.
3. **How they use Microlink**: which products, where in the stack. Feeds the usage and reasons sections and CTA routing.
4. **Testimonial**: a real quote with author, role and avatar. `CustomerAbout` always renders it, so do not publish without one.
5. **Screenshots**: one hero image for `CustomerAbout` (required), and an optional one for `CustomerUsage`.
6. **Customer logo**: a file in `static/images/clients/` for `CustomerThanks`.
7. **CTA routing**: infer from the use case per `references/cta-routing.md`. Propose and confirm.
8. **Summary**: show all values, wait for explicit confirmation before writing.
9. **Write**: the page, the `customers.js` entry and the `vercel.json` redirect.

## Verification

1. `npx standard src/pages/use-cases/customers/<slug>.js`: fix until clean.
2. `npx vitest --no-watch --project integration use-cases typography-overrides button-usage em-dash-copy no-titleize`.
3. Check that no Handinger text or asset is left in the new page.

## Updating existing pages

Read the file, identify what needs changing, run only relevant steps, re-lint.
