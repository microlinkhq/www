import React, { useState } from 'react'
import { ServerStyleSheet } from 'styled-components'
import { runInNewContext } from 'node:vm'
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
  decodeURIComponent(
    src.slice(DOCUMENT_PREFIX.length).replaceAll('&#x27;', "'")
  )

const stylesOf = props => {
  const sheet = new ServerStyleSheet()
  renderMarkup(sheet.collectStyles(<ProviderEmbed {...props} />))
  const styles = sheet.getStyleTags()
  sheet.seal()
  return styles
}

const mountSwappable = async initialHtml => {
  let setHtml
  const Swappable = () => {
    const [html, set] = useState(initialHtml)
    setHtml = set
    return <ProviderEmbed html={html} />
  }
  const page = await mountInFakeDom(<Swappable />)
  return {
    page,
    frames: () => page.all(node => node.nodeName === 'IFRAME'),
    rerender: html => page.run(() => setHtml(html)),
    unmount: page.unmount
  }
}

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

  test('takes the first of two attributes with one name, as browsers do', () => {
    const [frame] = framesOf({
      html: '<iframe src="https://player.example/v/1" src="https://player.example/v/2" title="First" title="Second"></iframe>'
    })
    expect(frame).toMatchObject({
      src: 'https://player.example/v/1',
      title: 'First'
    })
  })

  test('centers the player in a block box, so a wrapper keeps its width', () => {
    const styles = stylesOf({ html: PLAYER })
    expect(styles).toContain('margin-inline:auto')
    expect(styles).not.toContain('display:flex')
  })

  test('loads a new player in a new frame, leaving history alone', async () => {
    const { frames, rerender, unmount } = await mountSwappable(PLAYER)
    const [first] = frames()
    await rerender(PLAYER.replace('/v/1', '/v/2'))
    expect(frames()[0]).not.toBe(first)
    await unmount()
  })

  test('keeps every layout property a provider sizes its frame with', () => {
    const style = [
      'aspect-ratio:16/9',
      'border:none',
      'border-radius:12px',
      'bottom:0',
      'display:block',
      'height:152px',
      'left:0',
      'margin:0',
      'margin-bottom:1px',
      'margin-left:2px',
      'margin-right:3px',
      'margin-top:4px',
      'max-height:600px',
      'max-width:550px',
      'min-height:80px',
      'min-width:250px',
      'overflow:hidden',
      'padding:56.25% 0 0 0',
      'padding-bottom:1px',
      'padding-left:2px',
      'padding-right:3px',
      'padding-top:2px',
      'position:relative',
      'right:0',
      'top:0',
      'width:100%'
    ].join(';')
    const [frame] = framesOf({
      html: `<iframe src="https://player.example/v/1" style="${style}"></iframe>`
    })
    expect(frame.style.split(';').sort()).toEqual(style.split(';').sort())
  })

  test('delegates every feature a player may use', () => {
    const features =
      'accelerometer; autoplay; clipboard-write; encrypted-media; fullscreen; gyroscope; picture-in-picture; web-share'
    const [frame] = framesOf({
      html: `<iframe src="https://player.example/v/1" allow="${features}"></iframe>`
    })
    expect(frame.allow).toBe(features)
  })

  test('draws a lazy player, and keeps the scrolling it asks for', () => {
    const [frame] = framesOf({
      html: '<iframe src="https://player.example/v/1" scrolling="no" allow="camera"></iframe>'
    })
    expect(frame).toMatchObject({ loading: 'lazy', scrolling: 'no' })
    expect(frame).not.toHaveProperty('allow')
    expect(frame).not.toHaveProperty('allowfullscreen')
    expect(frame.style).toBe('border:0')
  })

  test('ignores a declaration with no value', () => {
    const [frame] = framesOf({
      html: '<iframe src="https://player.example/v/1" style="border:;width"></iframe>'
    })
    expect(frame.style).toBe('border:0')
  })

  test.each(['', 'allow-scripts allow-presentation'])(
    'keeps the sandbox "%s" a provider puts on its player',
    sandbox => {
      const [frame] = framesOf({
        html: `<iframe src="https://player.example/v/1" sandbox="${sandbox}"></iframe>`
      })
      expect(frame.sandbox).toBe(sandbox)
    }
  )

  test.each([
    ['no-referrer', 'no-referrer'],
    ['Same-Origin', 'same-origin'],
    ['unsafe-url', 'strict-origin-when-cross-origin']
  ])('sends no more than the page allows for %s', (policy, sent) => {
    const [frame] = framesOf({
      html: `<iframe src="https://player.example/v/1" referrerpolicy="${policy}"></iframe>`
    })
    expect(frame.referrerpolicy).toBe(sent)
  })

  test('names a player that has no title', () => {
    const [frame] = framesOf({
      html: '<iframe src="https://player.example/v/1"></iframe>'
    })
    expect(frame.title).toBe('Provider embed')
  })
})

const facebookWidget = (className, href) =>
  `<div id="fb-root"></div>\n<div class="${className}" data-href="${href}"><blockquote>A clip</blockquote></div>`

const FACEBOOK_SDK = [{ src: 'https://connect.facebook.net/en_US/sdk.js' }]

describe('ProviderEmbed Facebook widget', () => {
  test.each([
    ['fb-video', 'video.php', 'false', 'width:100%;aspect-ratio:16 / 9'],
    ['fb-post', 'post.php', 'true', 'width:100%;max-width:500px;height:600px'],
    ['extra fb-video', 'video.php', 'false', 'width:100%;aspect-ratio:16 / 9']
  ])(
    'draws %s with the plugin player, as its SDK cannot run in a document',
    (className, path, showText, size) => {
      const href = 'https://www.facebook.com/page/videos/1?a=1&b=2'
      const [frame] = framesOf({
        html: facebookWidget(className, href),
        scripts: FACEBOOK_SDK
      })
      expect(frame.src.replaceAll('&amp;', '&')).toBe(
        `https://www.facebook.com/plugins/${path}?href=${encodeURIComponent(
          href
        )}&show_text=${showText}`
      )
      expect(frame.style).toBe(`border:0;${size}`)
      expect(frame).toMatchObject({
        title: 'Provider embed',
        scrolling: path === 'video.php' ? 'no' : 'auto',
        referrerpolicy: 'strict-origin-when-cross-origin'
      })
      expect(frame.allow).toBe(
        'autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share'
      )
      expect(frame).toHaveProperty('allowfullscreen')
    }
  )

  test('finds the widget next to a class named like a built-in', () => {
    const [frame] = framesOf({
      html: facebookWidget('constructor fb-video', 'https://facebook.com/v/1'),
      scripts: FACEBOOK_SDK
    })
    expect(frame.src).toContain('plugins/video.php')
  })

  test('draws a reel in a portrait box', () => {
    const [frame] = framesOf({
      html: facebookWidget('fb-video', 'https://www.facebook.com/reel/1'),
      scripts: FACEBOOK_SDK
    })
    expect(frame.style).toBe(
      'border:0;width:100%;max-width:360px;aspect-ratio:9 / 16'
    )
  })

  const WIDGET_DIV =
    '<div class="fb-video" data-href="https://facebook.com/v/1"></div>'

  test.each([
    ['in a comment', `<!-- ${WIDGET_DIV} -->${PLAYER}`],
    ['before other markup', `${WIDGET_DIV}${PLAYER}`],
    ['after other markup', `<p>Hi</p>${WIDGET_DIV}`],
    [
      'around two quotes with markup between',
      `${WIDGET_DIV.slice(
        0,
        -6
      )}<blockquote></blockquote><p></p><blockquote></blockquote></div>`
    ],
    [
      'around a lookalike quote tag',
      `${WIDGET_DIV.slice(0, -6)}<blockquotes></blockquote></div>`
    ],
    [
      'around a second block',
      `${WIDGET_DIV.slice(0, -6)}<blockquote></blockquote><p></p></div>`
    ]
  ])('leaves a widget %s to the document', (_, markup) => {
    const [frame] = framesOf({ html: markup, scripts: FACEBOOK_SDK })
    expect(frame.src.startsWith(DOCUMENT_PREFIX)).toBe(true)
  })

  test('draws the markup exactly as Meta serves it', () => {
    const [frame] = framesOf({
      html: '<div id="fb-root"></div>\n<script async="1" src="https://connect.facebook.net/en_US/sdk.js#xfbml=1&amp;version=v27.0"></script><div class="fb-video" data-href="https://www.facebook.com/a/videos/1"><blockquote cite="x" class="fb-xfbml-parse-ignore"><a href="x">A <b>clip</b></a><p>text</p></blockquote></div>',
      scripts: FACEBOOK_SDK
    })
    expect(frame.src).toContain('plugins/video.php')
  })

  test('accepts the bare facebook.com host', () => {
    const [frame] = framesOf({
      html: facebookWidget('fb-video', 'https://facebook.com/v/1'),
      scripts: FACEBOOK_SDK
    })
    expect(frame.src).toContain('plugins/video.php')
  })

  test.each([
    ['another host', 'fb-video', 'https://evilfacebook.com/v/1'],
    ['plain http', 'fb-video', 'http://www.facebook.com/v/1'],
    ['no address', 'fb-video', ''],
    ['another widget', 'fb-page', 'https://www.facebook.com/page'],
    ['an inherited name', 'constructor', 'https://www.facebook.com/v/1']
  ])('keeps %s in its own document', (_, className, href) => {
    const [frame] = framesOf({
      html: facebookWidget(className, href),
      scripts: FACEBOOK_SDK
    })
    expect(frame.src.startsWith(DOCUMENT_PREFIX)).toBe(true)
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
    [
      'an inline document with a fallback address',
      '<iframe src="https://player.example/v/1" srcdoc="&lt;p&gt;Hi&lt;/p&gt;"></iframe>'
    ],
    [
      'an empty inline document',
      '<iframe src="https://player.example/v/1" srcdoc></iframe>'
    ],
    ['an unclosed wrapper', `<div>${PLAYER}`],
    [
      'a credentialless frame',
      '<iframe src="https://player.example/v/1" credentialless></iframe>'
    ],
    [
      'a frame with its own policy',
      '<iframe src="https://player.example/v/1" csp="script-src \'none\'"></iframe>'
    ],
    ['a lookalike wrapper tag', `<divider>${PLAYER}</div>`],
    [
      'a lookalike frame tag',
      '<iframes src="https://player.example/v/1"></iframe>'
    ]
  ])('shows %s in its own document', (_, markup) => {
    const html = renderMarkup(<ProviderEmbed html={markup} />)
    const [frame, ...others] = framesOf({ html: markup })
    expect(others).toEqual([])
    expect(frame.src.startsWith(DOCUMENT_PREFIX)).toBe(true)
    expect(frame).not.toHaveProperty('srcdoc')
    expect(documentOf(frame)).toContain(markup)
    expect(html).not.toContain(markup)
  })

  test('sandboxes the document, with only what widgets need', () => {
    const [frame] = framesOf({ html: WIDGET })
    expect(frame).toMatchObject({
      sandbox:
        'allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-forms allow-presentation',
      allow:
        'accelerometer; autoplay; clipboard-write; encrypted-media; fullscreen; gyroscope; picture-in-picture; web-share',
      loading: 'lazy',
      title: 'Provider embed'
    })
  })

  const runDocument = ({ html, scripts, present = [] }) => {
    const [frame] = framesOf({ html, scripts })
    const source = documentOf(frame).split('<script>')[1].split('</script>')[0]
    const posted = []
    const added = []
    const document = {
      baseURI: 'https://microlink.io/',
      documentElement: {},
      scripts: present.map(({ src, type = '', noModule = false }) => ({
        type,
        noModule,
        getAttribute: () => src
      })),
      body: {
        scrollHeight: 300,
        appendChild: node => added.push(node)
      },
      createElement: () => ({
        attributes: {},
        setAttribute (name, value) {
          this.attributes[name] = value
        }
      }),
      addEventListener: (type, listener) =>
        type === 'DOMContentLoaded' && listener()
    }
    runInNewContext(source, {
      document,
      parent: { postMessage: message => posted.push(message.height) },
      setTimeout: () => {},
      URL
    })
    return { posted, added }
  }

  test('leaves a player that comes with scripts to the document', () => {
    const [frame] = framesOf({
      html: PLAYER,
      scripts: [{ src: 'https://widget.example/a.js' }]
    })
    expect(frame.src.startsWith(DOCUMENT_PREFIX)).toBe(true)
  })

  test('stacks the markup and lets each wrapper fill the width', () => {
    const [frame] = framesOf({ html: WIDGET })
    expect(documentOf(frame)).toContain(
      'body{position:relative;display:flex;flex-direction:column;align-items:center}body>div,body>figure,body>section{width:-moz-available;width:-webkit-fill-available;width:stretch}'
    )
  })

  test('replaces half a surrogate pair instead of failing to render', () => {
    const [frame] = framesOf({ html: '<p>a\uD800b 🚀</p>' })
    expect(documentOf(frame)).toContain('<p>a\uFFFDb 🚀</p>')
  })

  test('reports the height of its content, so the frame can shrink', () => {
    expect(runDocument({ html: WIDGET }).posted).toEqual([300])
  })

  test('runs its own script before the markup, which cannot swallow it', () => {
    const [frame] = framesOf({ html: '<p></p><!-- <textarea>' })
    const html = documentOf(frame)
    expect(html.indexOf('<script>')).toBeLessThan(html.indexOf('<body>'))
    expect(html).toContain('<body><p></p><!-- <textarea></body></html>')
  })

  const WIDGET_SCRIPT = 'https://widget.example/a.js?x=1&y=2'

  test('adds the scripts the browser did not find in the markup', () => {
    const { added } = runDocument({
      html: WIDGET,
      scripts: [
        { src: WIDGET_SCRIPT, async: true, charset: 'utf-8' },
        { src: '//widget.example/b.js' },
        {},
        null
      ]
    })
    expect(
      added.map(({ src, async, attributes }) => ({ src, async, attributes }))
    ).toStrictEqual([
      { src: WIDGET_SCRIPT, async: true, attributes: { charset: 'utf-8' } },
      { src: '//widget.example/b.js', async: false, attributes: {} }
    ])
  })

  test('matches a script whatever the scheme of its address', () => {
    const { added } = runDocument({
      html: WIDGET,
      scripts: [{ src: WIDGET_SCRIPT }],
      present: [{ src: 'http://widget.example/a.js?x=1&y=2' }]
    })
    expect(added).toEqual([])
  })

  test.each([
    '',
    'module',
    'Text/JavaScript',
    ' text/javascript ',
    'text/ecmascript',
    'text/x-ecmascript',
    'text/x-javascript',
    'text/javascript1.5',
    'text/jscript',
    'text/livescript',
    'application/javascript',
    'application/ecmascript',
    'application/x-javascript'
  ])('does not add a script the markup runs as "%s"', type => {
    const { added } = runDocument({
      html: WIDGET,
      scripts: [{ src: WIDGET_SCRIPT }],
      present: [{ src: '//widget.example/a.js?x=1&y=2', type }]
    })
    expect(added).toEqual([])
  })

  test('does not add a module the markup runs, nomodule or not', () => {
    const { added } = runDocument({
      html: WIDGET,
      scripts: [{ src: WIDGET_SCRIPT }],
      present: [{ src: WIDGET_SCRIPT, type: 'Module', noModule: true }]
    })
    expect(added).toEqual([])
  })

  test.each(['text/template', 'application/json', 'importmap', ' module '])(
    'adds a script the markup only holds as %s',
    type => {
      const { added } = runDocument({
        html: WIDGET,
        scripts: [{ src: WIDGET_SCRIPT }],
        present: [{ src: WIDGET_SCRIPT, type }]
      })
      expect(added).toHaveLength(1)
    }
  )

  test('adds a script the markup only holds for old browsers', () => {
    const { added } = runDocument({
      html: WIDGET,
      scripts: [{ src: WIDGET_SCRIPT }],
      present: [{ src: WIDGET_SCRIPT, noModule: true }]
    })
    expect(added).toHaveLength(1)
  })

  test('accepts one script that is not in a list', () => {
    const { added } = runDocument({
      html: WIDGET,
      scripts: { src: WIDGET_SCRIPT }
    })
    expect(added).toHaveLength(1)
  })

  test('still reports the height after an address it cannot read', () => {
    const { added, posted } = runDocument({
      html: WIDGET,
      scripts: [{ src: 'https://[' }],
      present: [{ src: 'https://[' }]
    })
    expect(added).toEqual([])
    expect(posted).toEqual([300])
  })

  test('keeps a script address from closing its own tag', () => {
    const [frame] = framesOf({
      html: WIDGET,
      scripts: [{ src: '</script><p>' }]
    })
    expect(documentOf(frame)).not.toContain('</script><p>')
  })

  test('loads new markup in a new frame at its own height', async () => {
    const { page, frames, rerender, unmount } = await mountSwappable(WIDGET)
    const [first] = frames()
    await rerender('<blockquote>Another post</blockquote>')
    const [second] = frames()
    expect(second).not.toBe(first)
    expect(page.props(second).style).toBeUndefined()
    await unmount()
  })

  test('has an empty document when the response has no markup', () => {
    const [frame] = framesOf({ html: undefined })
    expect(documentOf(frame)).toContain('<body></body>')
  })
})

describe('ProviderEmbed height', () => {
  afterEach(() => vi.unstubAllGlobals())

  const mountWithWindow = async contentWindow => {
    const listeners = []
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
    return { page, frame, send }
  }

  test('ignores a sender that is gone while it has no window', async () => {
    const { page, frame, send } = await mountWithWindow(null)
    await send(null, 900)
    expect(page.props(frame).style).toBeUndefined()
    await page.unmount()
  })

  test('follows the height reported by its own document only', async () => {
    const contentWindow = {}
    const { page, frame, send } = await mountWithWindow(contentWindow)

    await send({}, 900)
    await send(null, 900)
    await send(contentWindow, 900, 'other')
    await send(contentWindow, 'tall')
    await send(contentWindow, 0)
    await send(contentWindow, -5)
    await send(contentWindow, Infinity)
    expect(page.props(frame).style).toBeUndefined()

    await send(contentWindow, 420.4)
    expect(page.props(frame).style).toEqual({ height: 421 })
    await page.unmount()
  })
})
