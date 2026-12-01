import React from 'react'

import { Link } from 'components/elements/Link'

export const SCREENSHOT_API_ANSWER = (
  <>
    <div>
      Absolutely. The tool is built on the{' '}
      <Link href='/screenshot'>Microlink Screenshot API</Link>, which provides a
      simple REST endpoint. Integrate with any language — Node.js, Python, Ruby,
      or plain cURL.
    </div>
    <div>
      Use the <Link href='/integrations/sdk'>Microlink SDK</Link> for Node.js,
      or hit the API directly from any HTTP client. Check the{' '}
      <Link href='/docs/guides/screenshot/embedding'>embedding guide</Link> for
      delivery and integration patterns.
    </div>
  </>
)

export const SCREENSHOT_CACHING_ANSWER = (
  <>
    <div>
      Screenshots are cached on our global CDN by default. Cached responses are
      served instantly and <b>don't count against your limit</b>. It lasts for
      24 hours.
    </div>
    <div>
      We only recommend turning off the cache if you need to take a screenshot
      of a page that changes frequently. Read the{' '}
      <Link href='/docs/guides/screenshot/caching-and-performance'>
        caching and performance guide
      </Link>{' '}
      for advanced strategies.
    </div>
  </>
)
