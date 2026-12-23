import React from 'react'
import { CodeExample as ProductCodeExample } from 'components/patterns/CodeExample'
import { ACCENT, FIRST_URL } from './shared'

export const CodeExample = ({ currentUrl }) => (
  <ProductCodeExample
    title='Metadata API'
    accent={ACCENT}
    docsHref='/docs/guides/metadata'
    height={100}
    mqlCode={{ url: currentUrl || FIRST_URL, meta: true }}
  >
    The Microlink website metadata API delivers unified structured data through
    a developer-friendly HTTP endpoint. One URL in, normalized metadata out,
    ready to power link previews, URL previews, content ingestion, and social
    card generation.
  </ProductCodeExample>
)
