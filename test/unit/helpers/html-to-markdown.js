import { describe, expect, test } from 'vitest'

import { htmlToMarkdown } from '../../../src/helpers/html-to-markdown.js'

const convert = (content, url = 'https://microlink.io/pricing') =>
  htmlToMarkdown({
    html: `<body><nav>Menu</nav><main id="main-content">${content}</main></body>`,
    selectors: ['#main-content'],
    url
  }).trim()

describe('htmlToMarkdown', () => {
  test('converts only the content', () => {
    expect(convert('<p>Body</p>')).toBe('Body')
  })

  test('takes the first selector that matches, in the order given', () => {
    const html =
      '<main id="main-content">Page <article data-docs-content>Docs</article></main>'
    const selectors = ['[data-docs-content]', '#main-content']
    const url = 'https://microlink.io/docs'
    expect(htmlToMarkdown({ html, selectors, url })).toBe('Docs\n')
    expect(
      htmlToMarkdown({ html, selectors: ['.missing', ...selectors], url })
    ).toBe('Docs\n')
  })

  test('returns nothing when no selector matches', () => {
    expect(
      htmlToMarkdown({
        html: '<p>Body</p>',
        selectors: ['#main-content'],
        url: 'https://microlink.io/'
      })
    ).toBe('')
  })

  test('joins the text React splits with comments', () => {
    expect(convert('<div>140M<!-- -->+ requests<!--$--> a month</div>')).toBe(
      '140M+ requests a month'
    )
  })

  test('keeps a heading with a line break on one line', () => {
    expect(convert('<h1>The web,<br/>ready for AI</h1>')).toBe(
      '# The web, ready for AI'
    )
    expect(convert('<h2><span>One<br/>two<br/>three</span></h2>')).toBe(
      '## One two three'
    )
  })

  test('keeps a code example exactly as it is, with its language', () => {
    const code = 'if (a &lt; b) {\n\n  run("<!-- x -->")\n}'
    expect(
      convert(
        `<pre><code class="language-js">${code.replace(
          '<!-- x -->',
          '&lt;!-- x --&gt;'
        )}</code></pre>`
      )
    ).toBe('```js\nif (a < b) {\n\n  run("<!-- x -->")\n}\n```')
  })

  test('writes a table as a Markdown table, with the labels of its icons', () => {
    const icon = (label, content) =>
      `<span role="img" aria-label="${label}">${content}</span>`
    const markdown = convert(
      `<table><thead><tr><th>Feature</th><th>A</th><th>B</th></tr></thead><tbody><tr><td>PDF</td><td>${icon(
        'Yes',
        '<svg aria-hidden="true"></svg>'
      )}</td><td>${icon('No', '-')}</td></tr></tbody></table>`
    )
    expect(markdown).toMatch(/^\| Feature +\| A +\| B +\|\n/)
    expect(markdown).toMatch(/\| PDF +\| Yes +\| No +\|$/)
  })

  test('separates the blocks inside a table cell', () => {
    expect(
      convert(
        '<table><tr><th>Feature</th></tr><tr><td>WebP<div>Sent by the CDN.</div><p>Automatic.</p></td></tr></table>'
      )
    ).toContain('| WebP Sent by the CDN. Automatic. |')
  })

  test('keeps the code inside a labelled panel', () => {
    expect(
      convert(
        '<div role="img" aria-label="Go example"><pre><code>go run .</code></pre></div>'
      )
    ).toBe('```\ngo run .\n```')
  })

  test.each([
    [
      'a label',
      '<svg role="img" aria-label="A press stamps cards."><path/></svg>',
      'A press stamps cards.'
    ],
    [
      'a title and a description',
      '<svg role="img"><title>How it works</title><desc>A request goes out.</desc><text>GET</text></svg>',
      'How it works. A request goes out.'
    ]
  ])('describes a drawing that has %s', (_, svg, description) => {
    expect(convert(svg)).toBe(description)
  })

  test('leaves out controls, drawings without a description and hidden copies', () => {
    expect(
      convert(
        [
          '<p>Body</p>',
          '<button>Copy</button>',
          '<svg><text>Axis</text></svg>',
          '<div aria-hidden="true"><p>Copy of the body</p></div>',
          '<svg role="img" aria-label="Hidden drawing" aria-hidden="true"></svg>',
          '<script>run()</script>',
          '<style>p{}</style>',
          '<img alt="Placeholder" src="data:image/gif;base64,R0lGOD"/>'
        ].join('')
      )
    ).toBe('Body')
  })

  test('keeps the tab panels that are closed when the page loads', () => {
    expect(
      convert('<div role="tabpanel" hidden><p>Other recipes</p></div>')
    ).toBe('Other recipes')
  })

  test('names a link after its label only when it has no name of its own', () => {
    const link = content =>
      `<a href="/use-cases/a" aria-label="Story A">${content}</a>`
    const href = '(https://microlink.io/use-cases/a)'
    expect(convert(link('<img alt="" src="/a.png"/>'))).toBe(`[Story A]${href}`)
    expect(convert(link('<span aria-hidden="true">A</span>'))).toBe(
      `[Story A]${href}`
    )
    expect(
      convert(link('<span><span aria-hidden="true">A</span></span>'))
    ).toBe(`[Story A]${href}`)
    expect(convert(link('Read it'))).toBe(`[Read it]${href}`)
    expect(convert(link('<img alt="Logo" src="/a.png"/>'))).toBe(
      `[![Logo](https://microlink.io/a.png)]${href}`
    )
  })

  test('separates links, also when each one has its own wrapper', () => {
    const links = '[A](https://microlink.io/a) [B](https://microlink.io/b)'
    expect(convert('<a href="/a">A</a><a href="/b">B</a>')).toBe(links)
    expect(
      convert('<span><a href="/a">A</a></span><span><a href="/b">B</a></span>')
    ).toBe(links)
  })

  test('makes every URL absolute and leaves other elements without one', () => {
    expect(
      convert(
        '<a href="/pdf">PDF</a> <a href="#faq">FAQ</a> <a href="mailto:a@example.com">Mail</a> <a>None</a>'
      )
    ).toBe(
      '[PDF](https://microlink.io/pdf) [FAQ](https://microlink.io/pricing#faq) [Mail](mailto:a@example.com) [None]()'
    )
  })

  test('keeps crossed-out text', () => {
    expect(convert('<p><del>$49</del> $39</p>')).toBe('~~$49~~ $39')
  })

  test('writes a URL in the text without escaping its scheme', () => {
    expect(convert('<p>GET https://api.microlink.io/</p>')).toBe(
      'GET https://api.microlink.io/'
    )
  })
})
