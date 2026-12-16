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
    for (const local of [
      '127.0.0.1',
      '10.0.0.1',
      'foo.localhost',
      'printer.local',
      'db.internal',
      '[::1]'
    ]) {
      expect(siteOf(local), local).toBeNull()
    }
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

test('swaps the image tags and nothing else', () => {
  const page = renderToStaticMarkup(
    <>
      <meta name='twitter:title' content='DESIGN.md Generator' />
      <meta property='og:image' content='https://microlink.io/a.png' />
      <meta name='twitter:image' content='https://microlink.io/a.png' />
      <meta property='og:image:alt' content='keep me' />
    </>
  )
  const html = withCardImage(page, 'https://og.example/og?a=1&b="2"')
  const escaped = 'https://og.example/og?a=1&amp;b=&quot;2&quot;'
  expect(html.split(`content="${escaped}"`)).toHaveLength(3)
  expect(html).toContain('content="keep me"')
  expect(html).not.toContain('a.png')
})
