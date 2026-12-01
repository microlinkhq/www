import { readFileSync } from 'node:fs'
import { describe, expect, test } from 'vitest'

const read = path =>
  readFileSync(new URL(`../../../${path}`, import.meta.url), 'utf8')

const REQUEST_ERROR_TOOLS = [
  'src/components/pages/embed-url/EmbedTool.js',
  'src/pages/tools/url-to-markdown.js',
  'src/pages/tools/website-screenshot/animated.js',
  'src/pages/tools/website-screenshot/full-page.js',
  'src/pages/tools/website-screenshot/index.js',
  'src/pages/tools/website-screenshot/mobile.js',
  'src/pages/tools/website-to-pdf/index.js'
]

const BULK_TOOLS = [
  'src/pages/tools/website-screenshot/bulk.js',
  'src/pages/tools/website-to-pdf/bulk.js'
]

const BULK_PARTS = 'src/components/pages/screenshot/tool/bulk-tool'

const readElement = (source, name) => {
  const elements = source.match(new RegExp(`<${name}\\n[^>]*>`, 'g'))
  expect(elements, name).toHaveLength(1)
  return elements[0]
}

describe('tool error panel', () => {
  test('single-result tools show the forced error ahead of the request', () => {
    REQUEST_ERROR_TOOLS.forEach(file => {
      expect(read(file), file).toContain('useForcedError(requestError)')
    })
  })

  test('bulk tools force the panel from ?state= while idle', () => {
    BULK_TOOLS.forEach(file => {
      const source = read(file)
      expect(source, file).toContain('useForcedError(null)')
      expect(readElement(source, 'IdlePreview'), file).toContain(
        'forcedError={forcedError}'
      )
    })
    const idlePreview = read(`${BULK_PARTS}/IdlePreview.js`)
    expect(idlePreview).toContain("forcedError ? 'forced-error' : 'empty'")
  })

  test('bulk tools announce a ZIP that is building, failing, or ready', () => {
    const success = read(`${BULK_PARTS}/SuccessSummary.js`)
    const failure = read(`${BULK_PARTS}/FailureSummary.js`)
    const history = read(`${BULK_PARTS}/HistoryPanel.js`)

    expect(success).toContain('{isZipping')
    expect(success).toContain("? 'Creating your ZIP file…'")
    expect(success).toContain(': zipError ||')
    expect(success).toContain(
      "'Your ZIP file is downloading. Check your downloads folder.'"
    )
    expect(success).toContain("role={zipError ? 'alert' : 'status'}")
    expect(success).toContain("color: zipError ? 'red9' : 'black50'")
    expect(failure).toContain("{zipError && (\n      <Text role='alert'")
    expect(history).toContain("{zipError && (\n      <Text role='alert'")

    const pages = BULK_TOOLS.map(file => {
      const source = read(file)
      ;['SuccessSummary', 'PartialDownload'].forEach(name => {
        const element = readElement(source, name)
        expect(element, file).toContain('isZipping={isZipping}')
        expect(element, file).toContain('zipError={zipError}')
      })
      expect(source, file).toMatch(/<HistoryPanel\n[^<]*zipError=\{zipError\}/)
      return source
    })

    ;[...pages, success, failure, history].forEach(source => {
      expect(source).not.toContain('{!isZipping')
      expect(source).not.toContain('{!zipError')
    })
  })

  test('sitemap and sharing debugger keep the forced error on top', () => {
    const sitemap = read(
      'src/components/pages/sitemap/hero/use-sitemap-state.js'
    )
    expect(sitemap).toContain('useForcedError(error)')
    expect(sitemap).toContain('error: shownError')
    const sharing = read('src/components/pages/sharing-debugger/hero/index.js')
    expect(sharing).toContain('useForcedError(null)')
    expect(sharing).toContain(
      "forcedError || (status === 'error' ? error : null)"
    )
  })

  test('the nytimes iframe cap is in both preview paths', () => {
    const source = read('src/components/pages/embed-url/EmbedTool.js')
    expect(source).toContain("src: 'https://www.nytimes.com/svc/oembed/'")
    expect(source).toContain("maxWidth: '440px'")
    expect(source.split('PROVIDER_FRAME_WIDTH_CSS').length - 1).toBe(3)
  })
})
