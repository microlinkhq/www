// @vitest-environment jsdom
import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, test } from 'vitest'

const DOCS = path.resolve('src/content/docs')
const GUIDE = path.join(DOCS, 'guides/embed/iframe.md')
const UNSAFE_EMBED =
  /innerHTML\s*=\s*(?:\w+\.)?html\b|__html:\s*(?:\w+\.)?html\b/
const PAGE_BODY = 'page.body.innerHTML = html'

const docs = fs
  .readdirSync(DOCS, { recursive: true })
  .filter(file => file.endsWith('.md'))

const loadHelper = () => {
  const [, source] = fs
    .readFileSync(GUIDE, 'utf8')
    .match(/```js\n(const SANDBOX[\s\S]*?)\n```/)
  // eslint-disable-next-line no-new-func
  return new Function(
    `${source.replace('export const', 'const')}\nreturn createEmbedFrame`
  )()
}

const documentOf = frame => {
  const [, encoded] = frame.src.match(/^data:text\/html;charset=utf-8,(.*)$/s)
  return new window.DOMParser().parseFromString(
    decodeURIComponent(encoded),
    'text/html'
  )
}

describe('the embed helper the iframe guide publishes', () => {
  const createEmbedFrame = loadHelper()

  test('loads a player from the address of its provider', () => {
    const src = 'https://www.youtube.com/embed/aqz-KE-bpKQ?feature=oembed'
    const frame = createEmbedFrame({
      html: `<div><iframe src="${src}"></iframe></div>`,
      scripts: []
    })
    expect(frame.src).toBe(src)
  })

  test('puts a widget and its scripts in a document of their own', () => {
    const script = 'https://platform.x.com/widgets.js'
    const frame = createEmbedFrame({
      html: '<blockquote class="twitter-tweet">Hi</blockquote>',
      scripts: [{ src: script, async: true }]
    })
    const page = documentOf(frame)
    expect(page.querySelector('blockquote').textContent).toBe('Hi')
    expect(page.querySelector('script').src).toBe(script)
    expect(frame.hasAttribute('srcdoc')).toBe(false)
  })

  test.each([
    ['a script address', 'javascript:alert(1)'],
    ['the address of the page itself', `${window.location.origin}/account`],
    ['an address without https', 'http://example.com/player']
  ])('never loads %s as the player', (_, src) => {
    const frame = createEmbedFrame({
      html: `<iframe src="${src}"></iframe>`,
      scripts: []
    })
    expect(frame.src).toMatch(/^data:text\/html/)
  })
})

test.each(docs)('%s never writes provider markup into the page', file => {
  const source = fs
    .readFileSync(path.join(DOCS, file), 'utf8')
    .replace(PAGE_BODY, '')
  expect(source).not.toMatch(UNSAFE_EMBED)
})
