import { readFileSync } from 'node:fs'
import { describe, expect, test } from 'vitest'

const read = path =>
  readFileSync(new URL(`../../../../${path}`, import.meta.url), 'utf8')

const post = read('src/content/blog/google-goto-urls-explained.md')

const MAX_TITLE_LENGTH = 60
const MAX_DESCRIPTION_LENGTH = 160

const frontmatter = key =>
  post
    .match(new RegExp(`^${key}: (['"])(.*)\\1$`, 'm'))[2]
    .replaceAll("''", "'")

describe('matching what people search for', () => {
  test('names the google.com/goto link in a title Google shows whole', () => {
    const title = frontmatter('metaTitle')
    expect(title).toContain(frontmatter('title'))
    expect(title).toContain('google.com/goto')
    expect(title.length).toBeLessThanOrEqual(MAX_TITLE_LENGTH)
  })

  test('answers what the link is and whether it decodes in a description Google shows whole', () => {
    const description = frontmatter('description')
    expect(description).toMatch(/google\.com\/goto/)
    expect(description).toMatch(/redirect/)
    expect(description).toMatch(/decode/)
    expect(description.length).toBeLessThanOrEqual(MAX_DESCRIPTION_LENGTH)
  })

  test('answers the decode question with a GET, since HEAD hides the destination', () => {
    const answer = post
      .split('## How to decode a Google goto URL\n')[1]
      .split('\n## ')[0]
    expect(answer).toContain("You can't decode a goto URL yourself")
    expect(answer).toContain('%{redirect_url}')
    expect(answer).not.toMatch(/curl.* (-I|--head)\b/)
  })

  test('keeps what Google said apart from our own explanation', () => {
    const [google, ours] = post
      .split('## Why Google uses goto URLs\n')[1]
      .split('\n## ')[0]
      .split('Our read is')
    expect(google).toContain("Google hasn't said exactly why")
    expect(google).toContain(
      '> We have a long history of deploying technical measures against evolving forms of abuse, and we regularly take steps to protect our services and users.'
    )
    expect(google).toContain(
      '(https://www.seroundtable.com/google-search-goto-tracking-41957.html)'
    )
    expect(google).not.toMatch(/scrap/i)
    expect(ours).toMatch(/scrap/i)
    expect(ours).toContain('Google may have other reasons')
  })

  test('describes every image', () => {
    const images = [...post.matchAll(/!\[(.*?)\]\(/g)]
    expect(images.length).toBeGreaterThan(0)
    images.forEach(([, alt]) => expect(alt).not.toBe(''))
  })
})

describe('resolving google result links', () => {
  test('retries after Retry-After without starting the wait over', () => {
    expect(post).toContain('`503` with `Retry-After: N`')
    expect(post).toMatch(/^<RetryDiagram \/>$/m)
  })

  test('says the IP address plays no part in the wait', () => {
    expect(post).toContain('The IP address plays no part in it.')
  })

  test('links the EGOOGLELINK reference and the search guide', () => {
    expect(post).toContain('(/docs/api/basics/error-codes#egooglelink)')
    expect(post).toContain('(/docs/guides/search)')
  })

  test('shows the retry handled by microlink.io, never the low-level HTTP client', () => {
    expect(post).toContain("import createClient from 'microlink.io'")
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
})
