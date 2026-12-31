import { runInThisContext } from 'node:vm'

import { codeFences, mqlObjects, read } from './mql-examples'

export const CRAWL_PAGE = 'src/content/docs/api/parameters/crawl.md'

const toOptions = body => runInThisContext(`({${body}})`)

export const crawlAnswer = status =>
  codeFences(read(CRAWL_PAGE))
    .filter(code => code.includes('"status": "'))
    .map(JSON.parse)
    .find(answer => answer.status === status).data.crawl

export const crawlExamples = () => mqlObjects(read(CRAWL_PAGE)).map(toOptions)
