import { readFileSync } from 'node:fs'
import path from 'node:path'

import { createSearchHandler } from '../src/helpers/site-search-handler.js'

const INDEX_PATH = path.join(process.cwd(), 'api', '_site-search.json')

export const GET = createSearchHandler(() => readFileSync(INDEX_PATH, 'utf8'))
export const HEAD = GET
