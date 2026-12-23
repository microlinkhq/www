import React from 'react'
import { CodeExample as ProductCodeExample } from 'components/patterns/CodeExample'
import { ACCENT } from './shared'

const MQL_CODE = {
  url: 'https://basecamp.com/shapeup/0.3-chapter-01',
  pdf: { format: 'A4', margin: '0.35cm' }
}

export const CodeExample = () => (
  <ProductCodeExample
    title='HTML to PDF API'
    accent={ACCENT}
    docsHref='/docs/guides/pdf'
    height={175}
    mqlCode={MQL_CODE}
  >
    Microlink web to PDF API delivers enterprise-grade document conversion
    through a developer-friendly HTML to PDF web service.
  </ProductCodeExample>
)
