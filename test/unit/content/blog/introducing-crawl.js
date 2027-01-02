import { readFileSync } from 'node:fs'
import { describe, expect, test, vi } from 'vitest'

import { FREE_PLAN_REQUESTS_PER_DAY } from '../../../../src/helpers/free-tier'
import { DEFAULT_TTL_HOURS } from '../../../../src/helpers/plan-timeouts'

const post = readFileSync(
  new URL('../../../../src/content/blog/introducing-crawl.md', import.meta.url),
  'utf8'
)

const NUMBER_WORDS = ['zero', 'one', 'two', 'three', 'four', 'five']
const START_AND_CHECK_REQUESTS = 2

const AsyncFunction = (async () => {}).constructor

const [awaitSnippet, loopSnippet] = [...post.matchAll(/```js\n(.*?)```/gs)].map(
  ([, code]) => code.replace(/^import .*$/m, '')
)

const PAGES = [
  { url: 'https://microlink.io/a', data: { markdown: 'four' }, error: null },
  { url: 'https://microlink.io/b', data: null, error: { code: 'ENOTFOUND' } }
]

const createConsole = () => ({ log: vi.fn(), warn: vi.fn() })

const runLoop = async ({ stopped = null, truncated = false }) => {
  const console = createConsole()
  const crawl = {
    stopped,
    truncated,
    errors: [],
    async * [Symbol.asyncIterator] () {
      yield * PAGES
    }
  }
  await new AsyncFunction('microlink', 'console', loopSnippet)(
    { crawl: () => crawl },
    console
  )
  return console
}

describe('introducing crawl', () => {
  test('states what the free plan covers', () => {
    const pages =
      NUMBER_WORDS[FREE_PLAN_REQUESTS_PER_DAY - START_AND_CHECK_REQUESTS]

    expect(post).toContain(
      `its ${FREE_PLAN_REQUESTS_PER_DAY} requests a day cover only the start, ${pages} pages and one check`
    )
  })

  test('states how long the pages are kept', () => {
    const [body, note] = post.split('**Updated on January 2, 2027.**')

    expect(body).toContain(
      `**${DEFAULT_TTL_HOURS} hours** after the crawl ends`
    )
    expect(body).toContain(
      `${DEFAULT_TTL_HOURS} hours after the crawl ends, whether you read them or not`
    )
    expect(body).not.toMatch(/first read|28 days/)
    expect(note).toContain('A crawl now follows `ttl`')
    expect(note).toContain('before the change keeps that rule')
  })

  test('the await example prints a failed page by its error code', async () => {
    const console = createConsole()
    const createClient = () => ({
      crawl: async () => ({ pages: PAGES, completed: 1, failed: 1 })
    })

    await new AsyncFunction('createClient', 'console', awaitSnippet)(
      createClient,
      console
    )

    expect(console.log.mock.calls).toEqual([
      ['1 pages, 1 failed'],
      ['https://microlink.io/a', '4 characters'],
      ['https://microlink.io/b', 'ENOTFOUND']
    ])
  })

  test('the loop example warns about nothing on a complete crawl', async () => {
    const console = await runLoop({})

    expect(console.log.mock.calls).toEqual([
      ['https://microlink.io/a', 'ok'],
      ['https://microlink.io/b', 'ENOTFOUND']
    ])
    expect(console.warn).not.toHaveBeenCalled()
  })

  test('the loop example warns when the crawl ended early', async () => {
    const console = await runLoop({ stopped: 'quota' })

    expect(console.warn.mock.calls).toEqual([['It ended early:', 'quota']])
  })

  test('the loop example warns when pages may be missing', async () => {
    const console = await runLoop({ truncated: true })

    expect(console.warn.mock.calls).toEqual([
      ['The site may have more pages', []]
    ])
  })
})
