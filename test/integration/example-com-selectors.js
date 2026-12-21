import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import { describe, expect, test } from 'vitest'

const EXAMPLE_COM = 'https://example.com'

const REMOVED_FROM_EXAMPLE_COM = ['h1', 'a', 'div']

const READS_A_REMOVED_ELEMENT = new RegExp(
  `^(?:${REMOVED_FROM_EXAMPLE_COM.join('|')})(?![\\w-])`
)

const SELECTOR_PATTERNS = [
  /selector(?:All)?:\s*\\?['"]([^'"\\]+)/g,
  /\$\$?eval\(\s*\\?['"]([^'"\\]+)/g,
  /waitForSelector[:(]\s*\\?['"]([^'"\\]+)/g,
  /querySelector(?:All)?\(\s*\\?['"]([^'"\\]+)/g,
  /\.selector(?:All)?=([^&\s\\'"]+)/g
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

const targetsOnLine = line =>
  [...line.matchAll(URL_PATTERN)]
    .map(([url]) => targetOf(url))
    .filter(url => !NOT_A_TARGET.test(url))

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
    [...line.matchAll(pattern)].map(([, selector]) =>
      decodeURIComponent(selector).trim()
    )
  )

const findBrokenExampleComSelectors = (file, text) => {
  const lines = text.split('\n')
  return lines.flatMap((line, index) =>
    selectorsOn(line)
      .filter(selector => READS_A_REMOVED_ELEMENT.test(selector))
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
      "await page.waitForSelector('h1')\n\nconst result = await microlink.function('https://example.com', scrape)",
      "reads 'h1'"
    ]
  ])('catches %j', (snippet, finding) => {
    expect(findBrokenExampleComSelectors('snippet', snippet)).toEqual([
      expect.stringContaining(finding)
    ])
  })

  test.each([
    "  url: 'https://example.com',\n  data: { title: { selector: 'title', attr: 'text' } }",
    "  url: 'https://news.ycombinator.com',\n  data: { link: { selector: '.titleline > a', attr: 'href' } }",
    "  url: 'https://example.com/blog/post',\n  data: { title: { selector: 'h1', attr: 'text' } }",
    "  url: 'https://shop.example.com/product/42',\n  data: { title: { selector: 'h1' } }",
    "  url: 'https://example.com',\n  data: { heading: { selector: 'h1p' } }"
  ])('leaves %j alone', snippet => {
    expect(findBrokenExampleComSelectors('snippet', snippet)).toEqual([])
  })
})
