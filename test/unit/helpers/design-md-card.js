import fs from 'node:fs'
import path from 'node:path'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, test } from 'vitest'
import {
  cardUrl,
  siteOf,
  withCardImage
} from '../../../src/helpers/design-md-card'

describe('siteOf', () => {
  test('reads a bare host from what the visitor typed', () => {
    expect(siteOf('penpot.app')).toBe('penpot.app')
    expect(siteOf(' https://www.Penpot.app/pricing?x=1 ')).toBe('penpot.app')
    expect(siteOf('http://sub.penpot.app')).toBe('sub.penpot.app')
    expect(siteOf('www.com')).toBe('www.com')
  })

  test('leaves out what is not a public host name', () => {
    for (const value of [
      null,
      '',
      'localhost',
      'http://',
      'x.com&view=json',
      'x.com"onload',
      'a..b'
    ]) {
      expect(siteOf(value), value).toBeNull()
    }
  })
})

test('the card is the og service rendering the canonical tool page', () => {
  const url = new URL(cardUrl('penpot.app'))
  expect(url.origin + url.pathname).toBe('https://og.microlink.io/og')
  expect([...url.searchParams.keys()]).toEqual(['url'])
  const page = new URL(url.searchParams.get('url'))
  expect(page.href).toBe('https://microlink.io/tools/design-md?url=penpot.app')
  expect([...page.searchParams.keys()]).toEqual(['url'])
})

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
    <>
      <meta name='twitter:title' content='DESIGN.md Generator' />
      {imageMetas.map(([, attribute, key]) => (
        <meta key={key} {...{ [attribute]: key }} content={IMAGE} />
      ))}
      <meta property='og:image:alt' content='keep me' />
    </>
  )
  const html = withCardImage(page, 'https://og.example/og?a=1&b="2"')
  const escaped = 'https://og.example/og?a=1&amp;b=&quot;2&quot;'
  expect(html.split(`content="${escaped}"`)).toHaveLength(imageMetas.length + 1)
  expect(html).toContain('content="keep me"')
  expect(html).toContain('content="DESIGN.md Generator"')
  expect(html).not.toContain(IMAGE)
})
