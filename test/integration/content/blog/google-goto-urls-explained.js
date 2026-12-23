import { expect, test } from 'vitest'

import { between, read } from '../../../utils/read-source'

const post = read('src/content/blog/google-goto-urls-explained.md')

test('decodes the link with a GET, since HEAD hides the destination', () => {
  const answer = between(post, '## How to decode a Google goto URL\n', '\n## ')
  expect(answer).toContain('%{redirect_url}')
  expect(answer).not.toMatch(/curl.* (-I|--head)\b/)
})

test('keeps what Google said apart from our own explanation', () => {
  const google = between(post, '## Why Google uses goto URLs\n', 'Our read is')
  expect(google).toMatch(/^> /m)
  expect(google).not.toMatch(/scrap/i)
})

test('shows our SDK, never the low-level HTTP client', () => {
  expect(post).toContain("from 'microlink.io'")
  expect(post).not.toContain('@microlink/mql')
})

test('every code block names its language, which the code card needs to render', () => {
  const fences = post.match(/^```.*$/gm)
  const openings = fences.filter((_, index) => index % 2 === 0)
  expect(openings.length).toBeGreaterThan(0)
  openings.forEach(fence => expect(fence).toMatch(/^```[a-z]+$/))
})

test('names no third-party resolver', () => {
  expect(post).not.toMatch(/serper|scrape\.do/i)
})
