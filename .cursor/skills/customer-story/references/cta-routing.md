# CTA routing

The hero link (`CustomerHero`) and the bottom link (`callToAction`) point to the Microlink page that best matches the customer's primary use case. The skill MUST propose a target based on the user's "how they use Microlink" answer (step 3) and confirm it before writing.

## Use-case → target table

Match keywords from the user's description (case-insensitive, whole words and their plurals only, so `og` does not match inside `Google`). The keyword that appears first in the description wins. When two rows match at the same word, the upper row wins.

| Keyword(s) in use case                                                | CTA href      | Suggested label                  |
| --------------------------------------------------------------------- | ------------- | -------------------------------- |
| `screenshot`, `thumbnail`, `preview image`, `og image`, `social card` | `/screenshot` | Start capturing screenshots      |
| `pdf`                                                                 | `/pdf`        | Start generating PDFs            |
| `link preview`, `unfurl`                                              | `/link-preview` | Start building link previews   |
| `metadata`, `og`, `open graph`, `oembed`                              | `/metadata`   | Start extracting metadata        |
| `google`, `search results`, `serp`                                    | `/search`     | Start scraping Google            |
| `markdown`, `scrape content`, `article extraction`, `readability`    | `/markdown`   | Start scraping to markdown       |
| `logo`, `brand asset`, `favicon at scale`                             | `/brand`      | Start fetching brand logos       |
| `insights`, `lighthouse`, `performance audit`, `web vitals`           | `/insights`   | Start auditing performance       |
| `enterprise`, `dedicated infra`, `private cluster`                    | `/enterprise` | Talk to enterprise               |
| generic, "everything", or no clear keyword                            | `/pricing`    | Start your integration           |

## Heuristics

- If the use case mentions two products (e.g. "screenshots AND metadata"), pick the product the customer described **first** and surface the second one in the body copy of the CTA section.
- If the description is mostly about scale, billing, or volume rather than a specific endpoint, default to `/pricing`.
- Never silently pick. The skill MUST present the proposed `href` + label to the user and accept an override before writing the file.

## CTA copy rules

- The hero `linkLabel` follows the format `See how to integrate <product noun>`, for example `metadata`, `screenshots`, `PDFs`, `markdown`, `brand logos`, `Google search`. `callToAction.label` is the action label from the table.
- The two labels MUST be different. Example pair:
  - Hero: "See how to integrate screenshots"
  - Bottom: "Start capturing screenshots"
- Both labels are sentence case, no terminal period, no emoji.
- Keep `callToAction.label` under 6 words. In the hero `linkLabel`, keep the product noun to two words.
- The bottom button ("Get your free API key") is added by `StoryCallToAction`. Do not repeat it in a label.

## Output shape

Hero link:

```jsx
<CustomerHero
  customer={CUSTOMER}
  title='...'
  href='/screenshot'
  linkLabel='See how to integrate screenshots'
>
  ...
</CustomerHero>
```

Bottom CTA, passed to `CustomerLanding`:

```jsx
callToAction={{
  headlinePrefix: 'Ready to capture',
  headlineAccent: 'your own screenshots',
  body: '...',
  href: '/screenshot',
  label: 'Start capturing screenshots'
}}
```

The heading renders as `Ready to capture your own screenshots?`. If the target is not `/pricing`, the headline MAY mention the product.
