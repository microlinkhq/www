import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, test } from 'vitest'
import {
  PATHS_WITHOUT_PRODUCT,
  productFromPath
} from '../../src/helpers/dashboard-url'
import { SRC } from '../utils/jsx-source'

const PAGES = path.join(SRC, 'pages')

const pagePath = file =>
  `/${path.relative(PAGES, file)}`.replace(/(\/index)?\.\w+$/, '')

const toolPagePaths = fs
  .readdirSync(path.join(PAGES, 'tools'), {
    recursive: true,
    withFileTypes: true
  })
  .filter(entry => entry.isFile())
  .map(entry => pagePath(path.join(entry.parentPath, entry.name)))

const undecidedPages = (pages, withoutProduct) =>
  pages.filter(page => !productFromPath(page) && !withoutProduct.includes(page))

const staleEntries = (withoutProduct, pages) =>
  withoutProduct.filter(page => !pages.includes(page) || productFromPath(page))

describe('tool page products', () => {
  test('a page file maps to its route', () => {
    expect(pagePath(path.join(PAGES, 'tools/a/index.js'))).toBe('/tools/a')
    expect(pagePath(path.join(PAGES, 'tools/b.mdx'))).toBe('/tools/b')
  })

  test('reports a page with no product and no listing', () => {
    const pages = ['/tools/website-to-pdf', '/tools/listed', '/tools/new']

    expect(undecidedPages(pages, ['/tools/listed'])).toEqual(['/tools/new'])
  })

  test('reports a listing with no page or with a product', () => {
    const pages = ['/tools/website-to-pdf', '/tools/sitemap']
    const listed = ['/tools/gone', ...pages]

    expect(staleEntries(listed, pages)).toEqual([
      '/tools/gone',
      '/tools/website-to-pdf'
    ])
  })

  test('every tool page has a product or is listed as having none', () => {
    expect(undecidedPages(toolPagePaths, PATHS_WITHOUT_PRODUCT)).toEqual([])
  })

  test('a path listed as having no product is a tool page without one', () => {
    expect(staleEntries(PATHS_WITHOUT_PRODUCT, toolPagePaths)).toEqual([])
  })
})
