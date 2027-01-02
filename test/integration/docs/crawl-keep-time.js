import { globSync, readFileSync } from 'node:fs'
import { expect, test } from 'vitest'

const READS = /(?:\b|un)read(?:\b|_)/i

const KEEPS = /keep|kept|expir|hours|days|first/i

const SENTENCE_END = /\n\s*\n|\n(?=\s*(?:[-|#]|import ))|(?<=[.?!:])\s+/

const tiesReadingToKeeping = sentence =>
  READS.test(sentence) && KEEPS.test(sentence)

const sentencesOf = file => {
  const text = readFileSync(file, 'utf8')
  if (!/crawl/i.test(text)) return []
  return text
    .split(SENTENCE_END)
    .filter(tiesReadingToKeeping)
    .map(sentence => `${file}: ${sentence.replace(/\s+/g, ' ').trim()}`)
}

test.each([
  'keeps the results until you read them',
  'The pages are kept until you read them',
  'kept until 24 hours after you first read them',
  'A delivery that you answer is a first read when it has every page',
  'the first read sets it to 24 hours later',
  '24 hours after you start to\n        read them',
  'the pages last 24 hours from the first one you read',
  'If nobody read it, its pages can be up to 28 days old',
  'kept for 28&nbsp;days unread',
  'expire {UNREAD_CRAWL_DAYS} days later'
])('a page that says "%s" is listed', sentence => {
  expect(tiesReadingToKeeping(sentence)).toBe(true)
})

test('every sentence that ties reading a crawl to keeping it was reviewed', () => {
  const sentences = globSync('src/**/*.{js,md}').sort().flatMap(sentencesOf)
  expect(sentences).toMatchInlineSnapshot(`
    [
      "src/components/pages/use-cases/social-media/linkedin-jobs-scraper.js: Get your free API key and read your first posting today.', href:",
      "src/components/pages/use-cases/social-media/linkedin-scraper.js: Get your free API key and read your first page today.', href:",
      "src/components/patterns/UseCaseStory/registry/industries.js: if the store publishes a feed or an affiliate API, read that first.",
      "src/content/blog/introducing-crawl.md: The pages are kept for 24 hours after the crawl ends, whether you read them or not.",
      "src/content/blog/introducing-crawl.md: Run the first example on this page with your own \`url\` and \`include\`, then read:",
      "src/content/blog/introducing-crawl.md: When this post came out, the pages were kept for 24 hours after you first read them, or for 28 days when nobody did.",
      "src/content/docs/api/parameters/crawl.md: They are [kept for you to read](#how-long-pages-are-kept), and \`expiresAt\` says until when.",
      "src/content/docs/api/parameters/crawl.md: Then read the new one from its first page.",
      "src/content/docs/api/parameters/crawl.md: Read it before the crawl [expires](#how-long-pages-are-kept):",
      "src/content/docs/guides/common/crawl-a-site.md: The pages expire {DEFAULT_TTL_HOURS} hours after the crawl ends, whether you read them or not:",
      "src/content/docs/guides/common/crawl-a-site.md: | \`quota\` | Your plan ran out of requests | Read the finished pages when your quota resets, [before they expire](#if-it-runs-out-of-requests).",
      "src/content/docs/sdk/methods/crawl.md: The pages are kept for {DEFAULT_TTL_HOURS} hours after the crawl ends, whether you read them or not.",
      "src/content/docs/sdk/methods/sitemap.md: It is \`'links'\` as soon as one answer of the list had no sitemap to read, and \`undefined\` before the first answer.",
      "src/content/docs/sdk/methods/sitemap.md: It keeps a repeat that read everything, or else the answer with the highest \`total\`.",
      "src/content/fragments/changelog.md: Without one, that is 24 hours, whether you read it or not.",
    ]
  `)
})
