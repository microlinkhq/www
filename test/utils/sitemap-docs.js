import { runInThisContext } from 'node:vm'

import { mqlObjects, read } from './mql-examples'

export const PARAMETER_PAGE = 'src/content/docs/api/parameters/sitemap.md'

const toOptions = body => runInThisContext(`({${body}})`)

export const parameterExamples = () =>
  mqlObjects(read(PARAMETER_PAGE)).map(toOptions)
