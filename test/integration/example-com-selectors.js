import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import { describe, expect, test } from 'vitest'

const EXAMPLE_COM = 'https://example.com'

const ELEMENTS_ON_EXAMPLE_COM = new Set([
  'html',
  'head',
  'meta',
  'link',
  'title',
  'style',
  'body',
  'p',
  'script'
])

const NOT_A_TAG_NAME = /\[[^\]]*(?:\]|$)|[.#:][\w-]+/g

const readsMissingElement = selector =>
  (selector.replace(NOT_A_TAG_NAME, ' ').match(/[a-z][\w-]*/gi) ?? []).some(
    tag => !ELEMENTS_ON_EXAMPLE_COM.has(tag.toLowerCase())
  )

const SELECTOR_PATTERNS = [
  /selector(?:All)?:\s*\\?['"]([^'"\\]+)/g,
  /\$\$?eval\(\s*\\?['"]([^'"\\]+)/g,
  /waitForSelector[:(]\s*\\?['"]([^'"\\]+)/g,
  /querySelector(?:All)?\(\s*\\?['"]([^'"\\]+)/g,
  /\.selector(?:All)?=([^&\s\\'"]+)/g,
  /page\.\$\$?\(\s*\\?['"]([^'"\\]+)/g,
  /page\.(?:click|hover|focus|type)\(\s*\\?['"]([^'"\\]+)/g,
  /\b(?:click|element|hide|remove|scroll):\s*\[?\s*\\?['"]([^'"\\]+)/g
]

const URL_PATTERN = /https?:\/\/[^\s'"`\\)]+/g

const NOT_A_TARGET =
  /microlink\.io\/(?:docs|blog|pricing|efunction)|pptr\.dev|cdn\.|github\.com|schema\.org|dashboard\.microlink\.io/

const SEARCH_RADIUS = 15

const targetOf = url => {
  const viaApi = url.match(/[?&]url=([^&]+)/)
  const target = viaApi ? decodeURIComponent(viaApi[1]) : url
  return target.replace(/[.,;]+$/, '')
}

const DECLARED_TARGET = /\burl(?:=|:\s*['"])(https?:\/\/[^\s'"`\\&)]+)/

const targetsOnLine = line => {
  const declared = line.match(DECLARED_TARGET)
  if (declared) return [targetOf(declared[1])]
  return [...line.matchAll(URL_PATTERN)]
    .map(([url]) => targetOf(url))
    .filter(url => !NOT_A_TARGET.test(url))
}

const nearestTarget = (lines, index) => {
  for (let distance = 0; distance <= SEARCH_RADIUS; distance++) {
    for (const at of [index - distance, index + distance]) {
      const [target] = targetsOnLine(lines[at] ?? '')
      if (target) return target
    }
  }
  return null
}

const selectorsOn = line =>
  SELECTOR_PATTERNS.flatMap(pattern =>
    [...line.matchAll(pattern)]
      .filter(({ index }) => line[index - 1] !== '`')
      .map(([, selector]) => decodeURIComponent(selector).trim())
  )

const findBrokenExampleComSelectors = (file, text) => {
  const lines = text.split('\n')
  return lines.flatMap((line, index) =>
    selectorsOn(line)
      .filter(readsMissingElement)
      .filter(() => nearestTarget(lines, index) === EXAMPLE_COM)
      .map(selector => `${file}:${index + 1} reads '${selector}'`)
  )
}

const sourceFiles = () =>
  execFileSync('git', ['ls-files', 'src'], { encoding: 'utf8' })
    .split('\n')
    .filter(file => /\.(?:md|mdx|js|jsx|ts|tsx)$/.test(file))

describe('examples that run against example.com', () => {
  test('read only elements example.com still has', () => {
    const broken = sourceFiles().flatMap(file =>
      findBrokenExampleComSelectors(file, fs.readFileSync(file, 'utf8'))
    )
    expect(broken).toEqual([])
  })

  test.each([
    [
      "  url: 'https://example.com',\n  data: { title: { selector: 'h1', attr: 'text' } }",
      "reads 'h1'"
    ],
    [
      "microlink.function('https://example.com', ({ page }) => page.$eval('h1', el => el.textContent))",
      "reads 'h1'"
    ],
    [
      "  url: 'https://example.com',\n  data: { link: { selector: 'a', attr: 'href' } }",
      "reads 'a'"
    ],
    [
      'https://api.microlink.io?url=https://example.com&data.title.selector=h1&meta=false',
      "reads 'h1'"
    ],
    [
      "  url: 'https://example.com',\n  data: { links: { selectorAll: 'nav a' } }",
      "reads 'nav a'"
    ],
    [
      "  url: 'https://example.com',\n  data: { body: { selector: 'main' } }",
      "reads 'main'"
    ],
    [
      "  url: 'https://example.com',\n  data: { more: { selector: 'p > a' } }",
      "reads 'p > a'"
    ],
    [
      "await page.waitForSelector('h1')\n\nconst result = await microlink.function('https://example.com', scrape)",
      "reads 'h1'"
    ]
  ])('catches %j', (snippet, finding) => {
    expect(findBrokenExampleComSelectors('snippet', snippet)).toEqual([
      expect.stringContaining(finding)
    ])
  })

  test.each(['# Example Domain', 'illustrative examples', 'More information…'])(
    'shows no output example.com stopped producing: %s',
    staleOutput => {
      const stale = sourceFiles().filter(file =>
        fs.readFileSync(file, 'utf8').includes(staleOutput)
      )
      expect(stale).toEqual([])
    }
  )

  test.each([
    ["page.$('h1')", 'h1'],
    ["page.$$('li')", 'li'],
    ["page.click('button')", 'button'],
    ["page.hover('nav')", 'nav'],
    ["page.focus('input')", 'input'],
    ["page.type('input', 'text')", 'input']
  ])('catches the puppeteer call %s', (call, selector) => {
    const snippet = `microlink.function('https://example.com', ({ page }) => ${call})`
    expect(findBrokenExampleComSelectors('snippet', snippet)).toEqual([
      expect.stringContaining(`reads '${selector}'`)
    ])
  })

  test.each([
    ['click', 'h1'],
    ['element', 'section'],
    ['hide', 'aside'],
    ['remove', 'header'],
    ['scroll', 'footer']
  ])('catches the %s parameter', (parameter, selector) => {
    const snippet = `  url: 'https://example.com',\n  ${parameter}: '${selector}'`
    expect(findBrokenExampleComSelectors('snippet', snippet)).toEqual([
      expect.stringContaining(`reads '${selector}'`)
    ])
  })

  test.each([
    "  url: 'https://example.com',\n  data: { title: { selector: 'title', attr: 'text' } }",
    "  url: 'https://news.ycombinator.com',\n  data: { link: { selector: '.titleline > a', attr: 'href' } }",
    "  url: 'https://example.com/blog/post',\n  data: { title: { selector: 'h1', attr: 'text' } }",
    "  url: 'https://shop.example.com/product/42',\n  data: { title: { selector: 'h1' } }",
    "  url: 'https://example.com',\n  data: { description: { selector: 'body > p' } }",
    "Override the default rule of `selectorAll: 'img'` on https://example.com",
    "https://api.microlink.io?url=https://example.com&meta=false\n\n  url: 'https://microlink.io/docs/overview',\n  data: { html: { selector: 'main' } }",
    "  url: 'https://example.com',\n  data: { heading: { selector: '.h1, [data-h1]' } }",
    "  url: 'https://example.com',\n  data: { name: { selector: 'meta[property=\"og:title\"]', attr: 'content' } }"
  ])('leaves %j alone', snippet => {
    expect(findBrokenExampleComSelectors('snippet', snippet)).toEqual([])
  })
})
