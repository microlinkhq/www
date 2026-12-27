import { createRequire } from 'node:module'
import { expect, test } from 'vitest'

import { DOCS, read } from '../../utils/mql-examples'

const createClient = createRequire(import.meta.url)('microlink.io')

const SEARCH_CALL = /\.search\s*\(|\bmicrolink(?:\.io)?(?:@\S+)? search\b/

const DETACH = /\bdetach\b/

const codeBlocks = text =>
  text.split(/^\s*```.*$/m).filter((_, index) => index % 2 === 1)

test('the SDK search does not send detach', async () => {
  let requested
  await createClient().search('kubernetes', {
    detach: true,
    fetch: async request => {
      requested = new URL(request.url)
      return Response.json({ status: 'success', data: { results: [] } })
    }
  })
  expect(requested.searchParams.has('detach')).toBe(false)
})

test('no docs example passes detach to a search', () => {
  const examples = DOCS.filter(file =>
    codeBlocks(read(file)).some(
      code => SEARCH_CALL.test(code) && DETACH.test(code)
    )
  )
  expect(examples).toEqual([])
})
