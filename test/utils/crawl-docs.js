import { runInThisContext } from 'node:vm'

import { mqlObjects, read } from './mql-examples'

export const CRAWL_PAGE = 'src/content/docs/api/parameters/crawl.md'

const toOptions = body => runInThisContext(`({${body}})`)

export const crawlExamples = () => mqlObjects(read(CRAWL_PAGE)).map(toOptions)
