# UseCaseStory module and registry

Use cases and customer stories share the `/use-cases` route and folder, but a use case stays
testimonial-free.

## Barrel: `src/components/patterns/UseCaseStory/index.js`

| Export | Notes |
|---|---|
| `ACCENT` | `{ text: 'link', bgSoft: 'blue0', bgEdge: 'blue1', highlight: 'blue5' }`. Always blue. |
| `USE_CASES`, `VERTICALS`, `INDUSTRIES` | The registries. |
| `getUseCase`, `getVertical`, `getIndustry`, `verticalUseCases`, `partnerUseCases`, `pathToUseCase` | Registry helpers. |
| `Section`, `SectionInner` | Page section wrapper and max-width container. |
| `Caption`, `Figure`, `FigureImage` | Layout primitives. `FigureImage` is rounded, shadowed, centered, `maxWidth: 600px` by default. |
| `DashedGridOverlay` | Decorative background. Render once per page inside `<Layout>`. |
| `Eyebrow`, `StoryTag` | `<Eyebrow accent={ACCENT}>`, `<StoryTag accent={ACCENT}>`. |
| `WhyCard` | `accent, number, kicker, title, body`. |
| `MoreUseCases` | `accent, currentSlug`, optional `slugs, eyebrow, title, mt`. Renders nothing with fewer than two entries. |
| `UseCaseLanding`, `UseCaseFaqSection`, `VerticalIconTile` | Intent landing parts. |
| `useCaseStructured`, `verticalStructured`, `industryStructured`, `customersStructured` | Structured data for `Head`. |
| `VerticalHub`, `IndustryHub`, `CustomersHub`, `ProductUseCases`, `RelatedUseCasesSection`, `UseCaseCard`, `UseCaseGroups`, `CardGrid` | Hub and card parts. |

The bottom CTA is not in the barrel. Import `StoryCallToAction` from
`components/patterns/CallToAction/story` and `useCaseSignupCta` from
`components/patterns/UseCaseStory/use-cases`.

- Import these by name. **Never redefine them locally.**
- **Never edit the `CustomerStory` files.** Use-case pages borrow their primitives.
- There is **no** `Testimonial` and **no** `FlowDiagram` on use-case pages. Use code blocks.

## `StoryCallToAction`

| Prop | Notes |
|---|---|
| `cta` | Analytics name: `useCaseSignupCta('<slug>')`. |
| `headlinePrefix`, `headlineAccent` | Heading reads `<prefix> <accent>?`. Write it as a question. |
| `body` | Caption. Later sentences that mention the free key are dropped. |
| `href`, `label` | Link under the sign-up button. Both or neither. |

## Registry

- `use-cases.js` holds `PARTNER_RECIPES` and joins them with the arrays in `registry/`:
  `website-screenshot`, `website-to-pdf`, `website-to-markdown`, `website-metadata`,
  `scraping`, `proxy`, `search-api` and `social-media`.
- `registry/verticals.js` holds `VERTICALS`. `registry/industries.js` holds `INDUSTRIES`.
- `USE_CASES` is every entry without `draft: true`.

`slug` MUST equal the page path under `src/pages/use-cases/` without `.js`, and the
`currentSlug` passed to `MoreUseCases` on that page.

## The listing page: you don't edit it per use case

`src/pages/use-cases/index.js` renders a rotating customer hero, a "Trusted by innovative
companies" logo bar, then `UseCaseGroups` (`hub/use-case-groups.js`). Its tabs are All,
Customer stories, one per vertical, By industry and Partner recipes. A new entry shows up
on its own.
