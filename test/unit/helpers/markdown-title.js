import { describe, expect, test } from 'vitest'

import { prependTitle } from '../../../src/helpers/markdown-title.js'

describe('prependTitle', () => {
  test('prepends the title as an h1', () => {
    expect(prependTitle('filename', 'Type: <string>')).toBe(
      '# filename\n\nType: <string>'
    )
  })

  test.each([
    ['a heading', '# Payment details\n\nBody', '## Payment details\n\nBody'],
    ['an empty heading', '#\n\n###', '##\n\n###'],
    [
      'a heading after a code block',
      '```bash\n# comment\n```\n\n# Title',
      '```bash\n# comment\n```\n\n## Title'
    ],
    [
      'a heading between code blocks',
      '```\none\n```\n\n# Title\n\n```\ntwo\n```',
      '```\none\n```\n\n## Title\n\n```\ntwo\n```'
    ],
    [
      'a heading after inline code',
      '```code``` text\n\n# Title\n\n```\ncode\n```',
      '```code``` text\n\n## Title\n\n```\ncode\n```'
    ],
    [
      'a heading after backticks that end a line',
      'text ```\n# Title\n```',
      'text ```\n## Title\n```'
    ],
    [
      'a heading between double backticks',
      '``\n# Title\n``',
      '``\n## Title\n``'
    ],
    [
      'a heading after a closing fence with trailing spaces',
      '```\n# one\n```  \n\n# Title\n\n```\n# two\n```',
      '```\n# one\n```  \n\n## Title\n\n```\n# two\n```'
    ],
    [
      'an unindented heading that ends a list with an open code block',
      '- Run:\n\n  ```\n# comment\n  ```',
      '- Run:\n\n  ```\n## comment\n  ```'
    ],
    ['an indented heading', '   # Title', '   ## Title'],
    ['an underlined heading', 'Title\n=====', 'Title\n-----'],
    [
      'an underlined heading over several lines with trailing spaces',
      'a = b\nTitle\n===  ',
      'a = b\nTitle\n---  '
    ],
    ['an underlined hashtag', '#tag\n===', '#tag\n---'],
    [
      'an underlined hashtag followed by a non-breaking space',
      '#\u00A0tag\n===',
      '#\u00A0tag\n---'
    ],
    ['a heading with a tab after its marker', '#\tTitle', '##\tTitle'],
    ['an underline with a trailing tab', 'Title\n===\t', 'Title\n---\t'],
    [
      'headings with carriage return line endings',
      '# One\r\rTwo\r===\r',
      '## One\r\rTwo\r---\r'
    ],
    ['a heading in a quote', '> # Title', '> ## Title'],
    [
      'several headings',
      '# One\n\nTwo\n===\n\n# Three',
      '## One\n\nTwo\n---\n\n## Three'
    ],
    [
      'a heading after a byte-order mark',
      '\uFEFFText\n\n# Title',
      '\uFEFFText\n\n## Title'
    ],
    [
      'headings with Windows line endings',
      '# One\r\n\r\nTwo\r\n===\r\n',
      '## One\r\n\r\nTwo\r\n---\r\n'
    ]
  ])('keeps the title as the only h1 over %s', (_, markdown, expected) => {
    expect(prependTitle('Payment', markdown)).toBe(`# Payment\n\n${expected}`)
  })

  test.each([
    ['a subheading', '## Usage'],
    ['a subheading that ends with an equals sign', '## a ='],
    ['a hashtag', '#microlink'],
    ['a comment in a code block', '```bash\n# comment\n```'],
    ['a comment after a fence with a language', '```\n```bash\n# comment\n```'],
    [
      'a comment after backticks that end a line',
      '```\necho ```\n# comment\n```'
    ],
    [
      'a comment in a code block inside a list',
      '- Run:\n\n  ```\n  # comment\n  ```'
    ],
    [
      'a comment in a code block inside a numbered list',
      '1. Run:\n\n    ```bash\n    # comment\n    ```'
    ],
    ['a comment in a tilde code block', '~~~sh\n# comment\n~~~'],
    [
      'a comment after a fence of the other character',
      '~~~\n```\n# comment\n~~~'
    ],
    ['a comment in a code block that never closes', '```sh\n# comment'],
    ['a comment in indented code', '    # comment'],
    ['a comment in an HTML comment', '<!--\n# comment\n-->'],
    ['an underlined subheading', 'Usage\n---'],
    [
      'a comment after a nested fence',
      '````markdown\n```bash\nnpm install\n```\n# comment\n````'
    ],
    [
      'a comment closed by a longer fence',
      '```\n# one\n````\n\n```\n# two\n```'
    ]
  ])('leaves %s as it is', (_, markdown) => {
    expect(prependTitle('Usage', markdown)).toBe(`# Usage\n\n${markdown}`)
  })

  test('leaves a titleless page untouched', () => {
    expect(prependTitle(undefined, 'Type: <string>')).toBe('Type: <string>')
  })
})
