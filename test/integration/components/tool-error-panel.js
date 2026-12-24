import { readFileSync } from 'node:fs'
import { describe, expect, test } from 'vitest'

const read = path =>
  readFileSync(new URL(`../../../${path}`, import.meta.url), 'utf8')

const REQUEST_ERROR_TOOLS = [
  'src/components/pages/embed-url/EmbedTool.js',
  'src/pages/tools/url-to-markdown.js'
]

describe('tool error panel', () => {
  test('single-result tools show the forced error ahead of the request', () => {
    REQUEST_ERROR_TOOLS.forEach(file => {
      expect(read(file), file).toContain('useForcedError(requestError)')
    })
  })

  test('the sharing debugger keeps the forced error on top', () => {
    const sharing = read('src/components/pages/sharing-debugger/hero/index.js')
    expect(sharing).toContain('useForcedError(null)')
    expect(sharing).toContain(
      "forcedError || (status === 'error' ? error : null)"
    )
  })

  test('the nytimes iframe cap is in both preview paths', () => {
    const embed = name =>
      read(`src/components/patterns/ProviderEmbed/${name}.js`)
    const source = embed('frame-width')
    expect(source).toContain("src: 'https://www.nytimes.com/svc/oembed/'")
    expect(source).toContain("maxWidth: '440px'")
    expect(embed('index').split('FRAME_WIDTH_CSS').length - 1).toBe(2)
    expect(embed('ProviderDocument').split('FRAME_WIDTH_CSS').length - 1).toBe(
      2
    )
  })
})
