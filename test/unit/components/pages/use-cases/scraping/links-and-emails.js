import { describe, expect, test } from 'vitest'

import { CONTENT } from '../../../../../../src/components/pages/use-cases/scraping/links-and-emails'

describe('what links and emails say about pages a sitemap leaves out', () => {
  const faq = CONTENT.faq.find(({ question }) =>
    question.includes('crawl the whole website')
  )

  test.each([
    ['outro', CONTENT.how.outro],
    ['FAQ answer', faq.answer]
  ])('the %s points to a crawl depth', (name, text) => {
    expect(text).toContain('[depth](/docs/api/parameters/crawl#depth)')
  })
})
