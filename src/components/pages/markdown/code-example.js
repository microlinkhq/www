import React from 'react'
import { colors } from 'theme'
import { CodeExample as ProductCodeExample } from 'components/patterns/CodeExample'

const MQL_CODE = {
  url: 'https://docs.stripe.com/api',
  markdown: { selector: 'main', toc: false },
  meta: false,
  embed: 'markdown'
}

export const CodeExample = () => (
  <ProductCodeExample
    title='URL to Markdown API'
    accent={colors.orange7}
    docsHref='/docs/guides/content-conversion/url-to-markdown'
    height={140}
    mqlCode={MQL_CODE}
  >
    One GET request: markdown=true, or an object with the options you need. Call
    it from the Node.js SDK, the CLI, MCP or any HTTP client.
  </ProductCodeExample>
)
