import { expect, test } from 'vitest'

import { read } from '../../utils/mql-examples'

const PAGES = {
  'src/content/docs/api/parameters/crawl.md': [
    'keeps the results for 24 hours, or for the ttl you start it with',
    'counted from when it ends. Without one, that is {DEFAULT_TTL_HOURS} hours'
  ],
  'src/content/docs/guides/common/crawl-a-site.md': [
    '{DEFAULT_TTL_HOURS} hours after the crawl ends, whether you read them or not'
  ],
  'src/content/docs/sdk/methods/crawl.md': [
    '{DEFAULT_TTL_HOURS} hours after the crawl ends, whether you read them or not'
  ],
  'src/components/pages/crawl/comparison.js': [
    '{DEFAULT_TTL_HOURS} hours, or your ttl',
    'Both count from the end of the crawl'
  ],
  'src/components/pages/crawl/shared.js': [
    '{DEFAULT_TTL_HOURS} hours after it ends, or after the ttl you sent',
    '{DEFAULT_TTL_HOURS} hours after a crawl ends'
  ],
  'src/components/pages/use-cases/website-to-markdown/documentation-site.js': [
    '{DEFAULT_TTL_HOURS} hours after the crawl ends'
  ]
}

const SOURCE_SPACE = /(?:\s|&nbsp;|\\u00a0|\{' '\})+/g

test.each(Object.entries(PAGES))(
  '%s says that a crawl is kept from its end, not from its first read',
  (file, sentences) => {
    const page = read(file)
    sentences.forEach(sentence => expect(page).toContain(sentence))
    expect(page.replace(SOURCE_SPACE, ' ')).not.toMatch(
      /first read|UNREAD_CRAWL/i
    )
  }
)
