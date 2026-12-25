import { describe, expect, test } from 'vitest'

import { getResultPreview } from '../../../../../src/components/pages/embed-url/result-preview'
import { DEFAULT_CONFIG } from '../../../../../src/helpers/link-card'

const CARD = { title: 'Original title', url: 'https://example.com' }
const EMBED = {
  ...CARD,
  iframe: {
    html: '<iframe src="https://player.example"></iframe>',
    scripts: [{ src: 'https://player.example/embed.js', async: true }]
  }
}

const getPreview = props =>
  getResultPreview({
    data: CARD,
    config: DEFAULT_CONFIG,
    useCard: false,
    editOverrides: {},
    ...props
  })

describe('getResultPreview', () => {
  test('shows the iframe and copies it in a frame of its own', () => {
    const preview = getPreview({ data: EMBED })
    expect(preview).toMatchObject({
      apiHasIframe: true,
      showCard: false,
      iframeScripts: EMBED.iframe.scripts
    })
    expect(preview.previewHtml).toContain('https://player.example')
    expect(preview.previewHtml).not.toContain('embed.js')
    expect(preview.copyHtml).toMatch(/^<iframe [^<>]*><\/iframe>$/)
    expect(preview.copyHtml).toContain('embed.js')
  })

  test('copies the height the preview measured', () => {
    const { copyHtml } = getPreview({ data: EMBED, frameHeight: 731 })
    expect(copyHtml).toContain(' height="731"')
  })

  test('shows the card when chosen, or when there is no iframe', () => {
    expect(getPreview({ data: EMBED, useCard: true })).toMatchObject({
      apiHasIframe: true,
      showCard: true
    })
    expect(getPreview()).toMatchObject({ apiHasIframe: false, showCard: true })
  })

  test('puts edits in both outputs but edit hooks only in the preview', () => {
    const { previewHtml, copyHtml } = getPreview({
      editOverrides: { title: 'Edited title' }
    })
    for (const html of [previewHtml, copyHtml]) {
      expect(html).toContain('Edited title')
      expect(html).not.toContain('Original title')
    }
    expect(previewHtml).not.toBe(copyHtml)
  })
})
