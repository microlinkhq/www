# Template

The template is a real page: `src/pages/use-cases/customers/handinger.js`. Copy it to
`src/pages/use-cases/customers/<slug>.js`, then change these. The parts and their props are
listed in `SKILL.md`.

| In the copy | Change to |
|---|---|
| `getCustomer('handinger')` | The new slug. Add the `customers.js` entry first. |
| `WEBSITE` | The customer's site, starting with `https://`. |
| `REASONS` | Three `{ kicker, title, body }` entries. |
| `callToAction` | `headlinePrefix`, `headlineAccent`, `body`, `href`, `label` (see `cta-routing.md`). |
| `thanks` | `logo.src`, `logo.width`, `logo.height` (real pixel size) and `purpose`, which ends the sentence "for choosing Microlink to ...". |
| `CustomerHero` | `title`, `href`, `linkLabel` and the intro paragraph. |
| `CustomerAbout` | `image` (real pixel size), `title`, `quote` and two paragraphs. |
| `CustomerUsage` | `title`, the paragraphs, the `FlowDiagram` nodes and the screenshot. Drop the diagram or the screenshot (and its import) if there is none. |
| `CustomerReasons` | `title` and the lead paragraph. |
| `Head` | `title` and `description`. |

The other customer pages in the same folder show the optional spacing and logo props.
