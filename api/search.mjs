import { readFileSync } from 'node:fs'
import path from 'node:path'

import { createSearchHandler } from '../src/helpers/site-search-handler.js'

const readIndex = () =>
  readFileSync(path.join(process.cwd(), 'api', '_site-search.json'), 'utf8')

export const GET = createSearchHandler(readIndex)

export const HEAD = request => {
  const { status, headers } = GET(request)
  return new Response(null, { status, headers })
}
