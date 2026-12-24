import { createRequire } from 'node:module'
import fs from 'node:fs'
import path from 'node:path'
import vm from 'node:vm'
import { createElement } from 'react'
import { transform } from 'sucrase'
import { expect, test } from 'vitest'

const gatsbyRequire = createRequire(
  fs.realpathSync(path.resolve('node_modules/gatsby/package.json'))
)
const siteRequire = createRequire(path.resolve('gatsby-ssr.js'))
const { usePageDates, withPageDates } = siteRequire(
  './src/components/elements/Meta/page-dates.js'
)

const evaluate = (file, resolve, globals = {}) => {
  const { code } = transform(fs.readFileSync(file, 'utf8'), {
    transforms: ['jsx', 'imports'],
    production: true
  })
  const exports = {}
  vm.compileFunction(code, ['exports', 'require', ...Object.keys(globals)])(
    exports,
    resolve,
    ...Object.values(globals)
  )
  return exports
}

const CACHE_DIR = path.resolve('node_modules/gatsby/cache-dir')

const styledComponentsPlugin = siteRequire(
  'gatsby-plugin-styled-components/gatsby-ssr'
)

const loadHeadHandler = () => {
  const plugins = [
    { plugin: styledComponentsPlugin, options: {} },
    {
      plugin: evaluate(path.resolve('gatsby-ssr.js'), siteRequire),
      options: {}
    }
  ]
  const siteModules = {
    '../find-path': { grabMatchParams: () => ({}) },
    gatsby: { StaticQueryContext: siteRequire('react').createContext({}) }
  }
  const load = file =>
    evaluate(
      path.join(CACHE_DIR, file),
      request => {
        if (siteModules[request]) return siteModules[request]
        if (!request.startsWith('.')) {
          return request.startsWith('react')
            ? siteRequire(request)
            : gatsbyRequire(request)
        }
        const target = path.join(path.dirname(file), request)
        return target.endsWith('api-ssr-docs')
          ? { wrapRootElement: true }
          : load(`${target}.js`)
      },
      { plugins, __BASE_PATH__: '' }
    )
  return load('head/head-export-handler-for-ssr.js').headHandlerForSSR
}

const PrintedDates = () =>
  createElement('meta', {
    name: 'dates',
    content: JSON.stringify(usePageDates())
  })

test('Gatsby renders Head with the dates of its page context', () => {
  const dates = { publishedDate: '2020-01-02', modifiedDate: '2026-03-04' }
  const head = []

  loadHeadHandler()({
    pageComponent: { Head: () => createElement(PrintedDates) },
    setHeadComponents: components => head.push(...components),
    setHtmlAttributes: () => {},
    setBodyAttributes: () => {},
    staticQueryContext: {},
    pageData: { result: { pageContext: { dates } } },
    pagePath: '/pricing'
  })

  expect(head.map(({ props }) => JSON.parse(props.content))).toEqual([dates])
})

test('the browser wraps Head with the same dates hook', () => {
  const browser = evaluate(path.resolve('gatsby-browser.js'), request =>
    request.endsWith('/page-dates') ? { withPageDates } : {}
  )

  expect(browser.wrapRootElement).toBe(withPageDates)
})
