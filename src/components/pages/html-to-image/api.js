import React from 'react'
import { layout } from 'theme'
import { Link } from 'components/elements/Link'
import { ToolApi } from 'components/patterns/Tools/ToolApi'

export const API_EXAMPLE = {
  apiKey: 'YOUR_API_TOKEN',
  url: 'https://example.com/?title=Hello%20from%20the%20URL',
  scripts:
    "document.body.innerHTML = '<h1 style=\"font: 72px system-ui\"></h1>'; document.querySelector('h1').textContent = new URLSearchParams(location.search).get('title')",
  viewport: { width: 1200, height: 630 },
  screenshot: true,
  meta: false,
  embed: 'screenshot.url'
}

export const HtmlToImageApi = () => (
  <ToolApi
    title='HTML to image API'
    titlePx={null}
    maxWidth={layout.normal}
    height={220}
    caption={
      <>
        The image URL is one call to the{' '}
        <Link href='/screenshot'>Screenshot API</Link>. <b>scripts</b> writes
        your HTML into the page and fills it from the <b>url</b>,{' '}
        <b>screenshot</b> captures it, and <b>embed</b> answers with the image
        itself.
      </>
    }
    mqlCode={API_EXAMPLE}
    docsHref='/docs/api/parameters/embed'
  />
)
