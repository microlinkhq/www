import React from 'react'
import { colors, theme } from 'theme'
import { CodeExample as ProductCodeExample } from 'components/patterns/CodeExample'

const MQL_CODE = {
  url: 'https://www.netflix.com/title/80057281',
  screenshot: { type: 'jpeg' },
  viewport: { width: 1920, height: 1080, deviceScaleFactor: 2 }
}

export const CodeExample = () => (
  <ProductCodeExample
    title='Screenshot API'
    accent={colors.red6}
    docsHref='/docs/guides/screenshot'
    height={320}
    mqlCode={MQL_CODE}
  >
    One GET request returns JSON. Add{' '}
    <span css={theme({ fontFamily: 'mono' })}>embed=screenshot.url</span>{' '}
    {'and the same URL returns the image, ready for an <img> tag or og:image.'}
  </ProductCodeExample>
)
