import { describe, expect, test } from 'vitest'

import {
  breakBetweenTags,
  byteLength,
  foldInlineBlocks,
  htmlSourceView,
  limitText,
  shownLabel,
  sizeLabel,
  toHtmlResult
} from '../../../../../../src/components/pages/html/hero/html-source'

const LONG_SCRIPT = 'x'.repeat(2048)

describe('foldInlineBlocks', () => {
  test('hides long script and style bodies behind their size', () => {
    expect(
      foldInlineBlocks(
        `<script type="module">${LONG_SCRIPT}</script><STYLE>${LONG_SCRIPT}</STYLE>`
      )
    ).toBe(
      '<script type="module">/* 2.0 KB hidden */</script><STYLE>/* 2.0 KB hidden */</STYLE>'
    )
  })

  test('keeps short blocks and markup untouched', () => {
    const html = '<style>a{color:red}</style><p>script</p>'
    expect(foldInlineBlocks(html)).toBe(html)
  })

  test.each(['</script\n>', '</script/>', '</SCRIPT foo>'])(
    'ends a block at %j, which closes it in a browser',
    close => {
      expect(
        foldInlineBlocks(
          `<script>${LONG_SCRIPT}${close}<p>kept</p><script></script>`
        )
      ).toBe(`<script>/* 2.0 KB hidden */${close}<p>kept</p><script></script>`)
    }
  )

  test('leaves an element whose name only starts with a block name', () => {
    const html = `<style-guide>${LONG_SCRIPT}</style-guide><style></style>`
    expect(foldInlineBlocks(html)).toBe(html)
  })

  test('is stable on its own output', () => {
    const once = foldInlineBlocks(`<script>${LONG_SCRIPT}</script>`)
    expect(foldInlineBlocks(once)).toBe(once)
  })
})

describe('breakBetweenTags', () => {
  test('puts each adjacent tag on its own line', () => {
    expect(breakBetweenTags('<html><head>  <title>a</title></head>')).toBe(
      '<html>\n<head>\n<title>a</title>\n</head>'
    )
  })
})

describe('limitText', () => {
  test('returns short text as is', () => {
    expect(limitText('a\nb', 10)).toEqual({ text: 'a\nb', isTruncated: false })
  })

  test('cuts long text at the last line break inside the limit', () => {
    expect(limitText('aaa\nbbb\nccc', 9)).toEqual({
      text: 'aaa\nbbb',
      isTruncated: true
    })
  })

  test('cuts a single long line at the limit', () => {
    expect(limitText('abcdef', 3)).toEqual({ text: 'abc', isTruncated: true })
  })
})

describe('htmlSourceView', () => {
  test('folds, breaks and limits the document', () => {
    const html = `<html><script>${LONG_SCRIPT}</script><body><p>hi</p></body></html>`
    expect(htmlSourceView(html)).toEqual({
      text: '<html>\n<script>/* 2.0 KB hidden */</script>\n<body>\n<p>hi</p>\n</body>\n</html>',
      isTruncated: false
    })
    expect(htmlSourceView(html, 30)).toEqual({
      text: '<html>',
      isTruncated: true
    })
  })
})

describe('toHtmlResult', () => {
  test('counts bytes, not characters', () => {
    expect(byteLength('é')).toBe(2)
    expect(toHtmlResult('https://a.com', '<p>é</p>')).toEqual({
      url: 'https://a.com',
      html: '<p>é</p>',
      bytes: 9
    })
  })

  test('a missing field becomes an empty document', () => {
    expect(toHtmlResult('https://a.com', null)).toEqual({
      url: 'https://a.com',
      html: '',
      bytes: 0
    })
  })
})

describe('labels', () => {
  test('name the full size and the lines shown', () => {
    expect(sizeLabel(705766)).toBe('689.2 KB total')
    expect(shownLabel('a\n'.repeat(1499) + 'a')).toBe('1,500 lines shown')
  })
})
