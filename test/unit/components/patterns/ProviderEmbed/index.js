import React from 'react'
import { afterEach, describe, expect, test, vi } from 'vitest'

import { ProviderEmbed } from '../../../../../src/components/patterns/ProviderEmbed'
import { mountInFakeDom } from '../../../../utils/fake-dom'
import { renderMarkup } from '../../../../utils/render-markup'

const PLAYER =
  '<iframe width="640" height="360" src="https://player.example/v/1?a=1&amp;b=2" title="It&#039;s a video" frameborder="0" allow="autoplay *; camera; encrypted-media" allowfullscreen></iframe>'

const WIDGET = '<blockquote class="post">A post</blockquote>'

const DOCUMENT_PREFIX = 'data:text/html;charset=utf-8,'

const attributesOf = tag =>
  Object.fromEntries(
    Array.from(tag.matchAll(/([\w-]+)="([^"]*)"/g), ([, key, value]) => [
      key.toLowerCase(),
      value
    ])
  )

const framesOf = props =>
  (
    renderMarkup(<ProviderEmbed {...props} />).match(/<iframe[^>]*>/g) ?? []
  ).map(attributesOf)

const documentOf = ({ src }) =>
  decodeURIComponent(src.slice(DOCUMENT_PREFIX.length))

describe('ProviderEmbed player', () => {
  test('draws a provider player with its own size and title', () => {
    const [frame, ...others] = framesOf({ html: PLAYER, scripts: [] })
    expect(others).toEqual([])
    expect(frame).toMatchObject({
      src: 'https://player.example/v/1?a=1&amp;b=2',
      width: '640',
      height: '360',
      title: 'It&#x27;s a video',
      allow: 'autoplay *; encrypted-media',
      referrerpolicy: 'strict-origin-when-cross-origin'
    })
    expect(frame).toHaveProperty('allowfullscreen')
  })

  test('keeps the wrapper that holds the aspect ratio', () => {
    const html = renderMarkup(
      <ProviderEmbed html='<div style="position:relative;height:0;padding-bottom:56.25%;color:red"><iframe src="//player.example/v/1" style="position:absolute;width:100%!important;height:100%"></iframe></div>' />
    )
    expect(html).toContain(
      '<div style="position:relative;height:0;padding-bottom:56.25%"><iframe src="https://player.example/v/1"'
    )
    expect(html).toContain(
      'style="border:0;position:absolute;width:100%;height:100%"'
    )
  })

  test('names a player that has no title', () => {
    const [frame] = framesOf({
      html: '<iframe src="https://player.example/v/1"></iframe>'
    })
    expect(frame.title).toBe('Provider embed')
  })
})

describe('ProviderEmbed document', () => {
  test.each([
    ['a widget', WIDGET],
    ['a player next to other markup', `${PLAYER}<p>Caption</p>`],
    ['an image', '<img src="https://img.example/1.png">'],
    ['a frame without a web address', '<iframe src="about:blank"></iframe>'],
    [
      'another kind of address',
      '<iframe src="mailto:hi@example.com"></iframe>'
    ],
    ['an inline document', '<iframe srcdoc="<p>Hi</p>"></iframe>'],
    ['an unclosed wrapper', `<div>${PLAYER}`]
  ])('shows %s in its own document', (_, markup) => {
    const html = renderMarkup(<ProviderEmbed html={markup} />)
    const [frame, ...others] = framesOf({ html: markup })
    expect(others).toEqual([])
    expect(frame.src.startsWith(DOCUMENT_PREFIX)).toBe(true)
    expect(frame).not.toHaveProperty('srcdoc')
    expect(documentOf(frame)).toContain(markup)
    expect(html).not.toContain(markup)
  })

  test('loads the provider scripts inside the document', () => {
    const [frame] = framesOf({
      html: PLAYER,
      scripts: [{ src: 'https://widget.example/a.js', async: true }, {}]
    })
    expect(documentOf(frame)).toContain(
      `${PLAYER}<script src="https://widget.example/a.js" async></script>`
    )
  })

  test('has an empty document when the response has no markup', () => {
    const [frame] = framesOf({ html: undefined })
    expect(documentOf(frame)).toContain('<body><script>')
  })
})

describe('ProviderEmbed height', () => {
  afterEach(() => vi.unstubAllGlobals())

  test('follows the height reported by its own document only', async () => {
    const listeners = []
    const contentWindow = {}
    const page = await mountInFakeDom(<ProviderEmbed html={WIDGET} />, {
      window: {
        addEventListener: (type, listener) =>
          type === 'message' && listeners.push(listener)
      },
      enhance: node => {
        if (node.nodeName === 'IFRAME') node.contentWindow = contentWindow
      }
    })
    const [frame] = page.all(node => node.nodeName === 'IFRAME')
    const send = (source, height, type = 'microlink-embed-resize') =>
      page.run(() =>
        listeners.forEach(listener =>
          listener({ source, origin: 'null', data: { type, height } })
        )
      )

    await send({}, 900)
    await send(null, 900)
    await send(contentWindow, 900, 'other')
    await send(contentWindow, 'tall')
    expect(page.props(frame).style).toBeUndefined()

    await send(contentWindow, 420.4)
    expect(page.props(frame).style).toEqual({ height: 421 })
    await page.unmount()
  })
})
