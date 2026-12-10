import { describe, expect, test } from 'vitest'
import { sourceHarness } from '../../utils/eval-source.mjs'

const { source, slice } = sourceHarness(
  'src/components/patterns/MultiCodeEditor/interactive/content-area.js'
)

const { source: editor } = sourceHarness(
  'src/components/patterns/MultiCodeEditor/MultiCodeEditorInteractive.js'
)

const { source: codeEditor } = sourceHarness(
  'src/components/patterns/MultiCodeEditor/interactive/interactive-code-editor.js'
)

const responseView = slice(
  "if (contentType.includes('application/json'))",
  'const handleKeyDown'
)

const [, contentTypeRead] = source
  .slice(0, source.indexOf("if (contentType.includes('application/json'))"))
  .match(/const contentType = (.*)\n\s*$/)

describe('response view', () => {
  test('waits for the blob URL before rendering the image', () => {
    expect(responseView).toContain('if (!imageUrl) return null')
    expect(responseView.indexOf('if (!imageUrl) return null')).toBeLessThan(
      responseView.indexOf('handleImageClick')
    )
  })

  test('the code view is a tabpanel the code tab controls', () => {
    expect(codeEditor).toMatch(
      /role='tabpanel'\s*aria-label='Code editor'\s*id=\{viewPanelId\(viewsId, 'code'\)\}\s*aria-labelledby=\{viewTabId\(viewsId, 'code'\)\}/
    )
  })

  test('every response body is a tabpanel the view tabs control', () => {
    const imageView = slice(
      "if (contentType.startsWith('image/'))",
      "aria-label='Response content'"
    )
    expect(responseView).toMatch(
      /<ViewPanel viewsId=\{viewsId\} view=\{activeView\}>\s*<Code/
    )
    expect(imageView).toMatch(
      /<ViewPanel viewsId=\{viewsId\} view=\{activeView\}>\s*<Flex/
    )
    expect(imageView).not.toContain('viewPanelId(')
    expect(source).toMatch(
      /const ViewPanel = [^]*?role='tabpanel'[^]*?id=\{viewPanelId\(viewsId, view\)\}[^]*?aria-labelledby=\{viewTabId\(viewsId, view\)\}/
    )
  })

  test('tolerates a failed request with no content type', () => {
    expect(source.match(/const contentType = (.*)/g)).toEqual([
      'const contentType = contentTypeOf(headers)',
      'const contentType = contentTypeOf(headers)'
    ])
    expect(contentTypeRead).toBe('contentTypeOf(headers)')
    expect(source.match(/contentType\.startsWith\('image\/'\)/g)).toHaveLength(
      2
    )
    expect(editor).toContain('showResponseFade(responseData)')
    expect(editor).not.toContain("headers['content-type'].includes")
  })
})
