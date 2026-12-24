import path from 'node:path'
import { describe, expect, test } from 'vitest'
import {
  PATHS_WITHOUT_PRODUCT,
  productFromPath
} from '../../src/helpers/dashboard-url'
import { SRC, walk } from '../utils/jsx-source'

const PAGES = path.join(SRC, 'pages')

const toolPagePaths = walk(path.join(PAGES, 'tools')).map(file =>
  `/${path.relative(PAGES, file)}`.replace(/(\/index)?\.[jt]sx?$/, '')
)

describe('tool page products', () => {
  test('every tool page has a product or is listed as having none', () => {
    const undecided = toolPagePaths.filter(
      page => !productFromPath(page) && !PATHS_WITHOUT_PRODUCT.includes(page)
    )

    expect(undecided).toEqual([])
  })

  test('a path listed as having no product is a tool page without one', () => {
    const stale = PATHS_WITHOUT_PRODUCT.filter(
      page => !toolPagePaths.includes(page) || productFromPath(page)
    )

    expect(stale).toEqual([])
  })
})
