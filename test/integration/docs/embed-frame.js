// @vitest-environment jsdom
import fs from 'node:fs'
import path from 'node:path'
import { runInNewContext } from 'node:vm'
import { describe, expect, test } from 'vitest'

const DOCS = path.resolve('src/content/docs')
const GUIDE = path.join(DOCS, 'guides/embed/iframe.md')
const MARKUP = String.raw`(?:\w+\??\.)*html\b`
const UNSAFE_EMBED = new RegExp(
  [
    String.raw`(?:inner|outer)HTML\s*\+?=\s*${MARKUP}`,
    String.raw`__html:\s*${MARKUP}`,
    String.raw`(?:insertAdjacentHTML|document\.write)\([^)\n]*\b${MARKUP}`,
    String.raw`\$\{${MARKUP}\}`
  ].join('|')
)

const SITE = 'https://site.test'

const docs = fs
  .readdirSync(DOCS, { recursive: true })
  .filter(file => file.endsWith('.md'))

const read = file => fs.readFileSync(path.join(DOCS, file), 'utf8')

const framingExamples = docs.flatMap(file =>
  [...read(file).matchAll(/```jsx?\n([\s\S]*?)\n```/g)]
    .map(([, source]) => source)
    .filter(source => !source.startsWith('const SANDBOX'))
    .filter(source => source.includes('createEmbedFrame('))
    .map(source => [file, source])
)

const loadHelper = () => {
  const [, source] = fs
    .readFileSync(GUIDE, 'utf8')
    .match(/```js\n(const SANDBOX[\s\S]*?)\n```/)
  return runInNewContext(
    `${source.replace('export const', 'const')}\ncreateEmbedFrame`,
    {
      DOMParser: window.DOMParser,
      URL,
      document,
      location: { origin: SITE }
    }
  )
}

const documentOf = frame => {
  const [, encoded] = frame.src.match(/^data:text\/html;charset=utf-8,(.*)$/s)
  return new window.DOMParser().parseFromString(
    decodeURIComponent(encoded),
    'text/html'
  )
}

const scriptsOf = frame =>
  [...documentOf(frame).querySelectorAll('script')].map(script =>
    script.getAttribute('src')
  )

describe('the embed helper the iframe guide publishes', () => {
  const createEmbedFrame = loadHelper()
  const PLAYER = 'https://www.youtube.com/embed/aqz-KE-bpKQ?feature=oembed'
  const WIDGET = '<blockquote class="twitter-tweet">Hi</blockquote>'
  const SCRIPT = 'https://platform.x.com/widgets.js'

  const frameFor = (html, scripts = []) => createEmbedFrame({ html, scripts })

  test('loads a player from the address of its provider', () => {
    const frame = frameFor(`<div><iframe src="${PLAYER}"></iframe></div>`)
    expect(frame.src).toBe(PLAYER)
  })

  test('skips an iframe that has no source', () => {
    const frame = frameFor(`<iframe></iframe><iframe src="${PLAYER}"></iframe>`)
    expect(frame.src).toBe(PLAYER)
  })

  test('keeps the size the provider gives a player', () => {
    const frame = frameFor(
      `<iframe src="${PLAYER}" width="200" height="113"></iframe>`
    )
    expect([frame.width, frame.height]).toEqual(['200', '113'])
    expect(frame.style.maxWidth).toBe('100%')
  })

  test.each([
    ['a widget', WIDGET],
    ['a player with no size', `<iframe src="${PLAYER}"></iframe>`],
    [
      'an iframe it does not load as a player',
      '<iframe src="http://example.com" width="200" height="113"></iframe>'
    ]
  ])('gives %s the default size', (_, html) => {
    const frame = frameFor(html)
    expect([frame.width, frame.height]).toEqual(['100%', '480'])
  })

  test('limits what the framed markup can do', () => {
    const frame = frameFor(WIDGET)
    expect(String(frame.sandbox).split(' ')).toEqual([
      'allow-scripts',
      'allow-same-origin',
      'allow-popups',
      'allow-popups-to-escape-sandbox',
      'allow-forms',
      'allow-presentation'
    ])
    expect(frame.allow.split('; ')).toEqual([
      'autoplay',
      'clipboard-write',
      'encrypted-media',
      'fullscreen',
      'picture-in-picture',
      'web-share'
    ])
    expect(frame.referrerPolicy).toBe('strict-origin-when-cross-origin')
    expect(frame.title).toBe('Embedded content')
  })

  test('puts a widget and its scripts in a document of their own', () => {
    const frame = frameFor(WIDGET, [{ src: SCRIPT, async: true }])
    expect(documentOf(frame).querySelector('blockquote').textContent).toBe('Hi')
    expect(scriptsOf(frame)).toEqual([SCRIPT])
    expect(frame.hasAttribute('srcdoc')).toBe(false)
  })

  test('loads a script the markup already has only once', () => {
    const frame = frameFor(`${WIDGET}\n<script src="${SCRIPT}"></script>`, [
      { src: SCRIPT }
    ])
    expect(scriptsOf(frame)).toEqual([SCRIPT])
  })

  test('gives an https address to sources that start with two slashes', () => {
    const src = '//platform.instagram.com/en_US/embeds.js'
    const frame = frameFor(
      `<a href="//instagram.com/p/1">Post</a><script src="${src}"></script>`,
      [{ src }]
    )
    expect(scriptsOf(frame)).toEqual([`https:${src}`])
    expect(documentOf(frame).querySelector('a').getAttribute('href')).toBe(
      'https://instagram.com/p/1'
    )
  })

  test('loads a player whose address starts with two slashes', () => {
    const frame = frameFor('<iframe src="//player.vimeo.com/video/1"></iframe>')
    expect(frame.src).toBe('https://player.vimeo.com/video/1')
  })

  test.each([
    ['a script address', 'javascript:alert(1)'],
    ['the address of the page itself', `${SITE}/account`],
    ['an address without https', 'http://example.com/player'],
    ['an address that does not parse', 'https://[']
  ])('never loads %s as the player', (_, src) => {
    const frame = frameFor(`<iframe src="${src}"></iframe>`)
    expect(frame.src).toMatch(/^data:text\/html/)
  })
})

test.each([
  'node.innerHTML = html',
  'node.innerHTML = embed.html',
  'node.innerHTML = data.iframe.html',
  'node.innerHTML += embed?.html',
  'node.outerHTML = embed.html',
  "node.insertAdjacentHTML('beforeend', embed.html)",
  'document.write(embed.html)',
  '<div dangerouslySetInnerHTML={{ __html: iframe.html }} />',
  ['`<article>$', '{html}</article>`'].join('')
])('spots provider markup written by %s', source => {
  expect(source).toMatch(UNSAFE_EMBED)
})

test.each(docs)('%s never writes provider markup into the page', file => {
  expect(read(file)).not.toMatch(UNSAFE_EMBED)
})

test.each(framingExamples)(
  '%s frames only an embed that exists',
  (_, source) => {
    expect(source).toMatch(/if \(embed\)|\|\| !embed\b/)
  }
)

test.each([null, undefined])(
  'the server-side example writes %s as data the browser can read',
  async missing => {
    const [, source] = framingExamples.find(([, code]) =>
      code.includes('res.send')
    )
    const microlink = {
      metadata: async () => ({ title: 'Title' }),
      embed: async () => missing
    }
    let body
    const res = { send: html => (body = html) }
    const AsyncFunction = (async () => {}).constructor
    await new AsyncFunction('microlink', 'res', 'url', source)(
      microlink,
      res,
      SITE
    )
    const page = new window.DOMParser().parseFromString(body, 'text/html')
    expect(JSON.parse(page.getElementById('embed').dataset.embed)).toBe(null)
  }
)
