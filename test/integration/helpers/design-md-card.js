import fs from 'node:fs'
import path from 'node:path'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test } from 'vitest'

import { withCardImage } from '../../../src/helpers/design-md-card'

const IMAGE = 'https://microlink.io/images/og/tools-design-md.png?v=1'

const metaSource = fs.readFileSync(
  path.join(process.cwd(), 'src/components/elements/Meta/Meta.js'),
  'utf8'
)

const imageMetas = [
  ...metaSource.matchAll(/<meta (\w+)='([\w:]+)' content=\{image\} \/>/g)
]

test('Meta writes four image tags, each with its key before its content', () => {
  expect(imageMetas.map(([, attribute, key]) => `${attribute}=${key}`)).toEqual(
    ['name=image', 'itemProp=image', 'name=twitter:image', 'property=og:image']
  )
  expect(metaSource.match(/content=\{image\}/g)).toHaveLength(imageMetas.length)
})

test('swaps every image tag Meta renders, and nothing else', () => {
  const page = renderToStaticMarkup(
    React.createElement(
      React.Fragment,
      null,
      React.createElement('meta', {
        name: 'twitter:title',
        content: 'DESIGN.md Generator'
      }),
      ...imageMetas.map(([, attribute, key]) =>
        React.createElement('meta', {
          key,
          [attribute]: key,
          content: IMAGE
        })
      ),
      React.createElement('meta', {
        property: 'og:image:alt',
        content: 'keep me'
      })
    )
  )
  const html = withCardImage(page, 'https://og.example/og?a=1&b="2"')
  const escaped = 'https://og.example/og?a=1&amp;b=&quot;2&quot;'
  expect(html.split(`content="${escaped}"`)).toHaveLength(imageMetas.length + 1)
  expect(html).toContain('content="keep me"')
  expect(html).toContain('content="DESIGN.md Generator"')
  expect(html).not.toContain(IMAGE)
})
