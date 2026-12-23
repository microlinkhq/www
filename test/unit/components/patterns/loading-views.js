import React from 'react'
import { describe, expect, test, vi } from 'vitest'

import { CapSplitPane } from '../../../../src/components/pages/markdown/capabilities/split-pane'
import { Viewport } from '../../../../src/components/pages/markdown/hero/viewport'
import { LoadingPreview } from '../../../../src/components/pages/screenshot/tool/animated/loading-preview'
import { PreviewDisplay } from '../../../../src/components/pages/screenshot/tool/PreviewDisplay'
import { colors } from '../../../../src/theme'
import { renderMarkup } from '../../../utils/render-markup'
import { renderStyles } from '../../../utils/render-styles'

vi.mock('components/patterns/BrowserToolbar/BrowserDetails', () => ({
  BrowserDetails: () => null
}))

const DIMMED = `background:${colors.black60}`
const SPINNER_STROKE = `stroke:${colors.white90};`
const OVERLAY_LABELS = /aria-label="(Loading [^"]+)" role="status"/g

const overlaysOf = element => {
  const { html, css } = renderStyles(element)
  return {
    labels: [...html.matchAll(OVERLAY_LABELS)].map(([, label]) => label),
    css
  }
}

describe('markdown loading overlays', () => {
  test('the hero dims its excerpt while it loads', () => {
    const { labels, css } = overlaysOf(
      <Viewport displayedContent='# Title' isLoading details={{}} />
    )
    expect(labels).toEqual(['Loading markdown'])
    expect(css).toContain(DIMMED)
    expect(css).toContain(SPINNER_STROKE)
  })

  test.each([
    ['markdown', { capLoading: true }, 'Loading markdown'],
    ['HTML', { capHtmlLoading: true }, 'Loading HTML']
  ])('the %s pane dims itself while it loads', (_, loading, label) => {
    const { labels, css } = overlaysOf(
      <CapSplitPane capDisplayed='' capHtmlDisplayed='' {...loading} />
    )
    expect(labels).toEqual([label])
    expect(css).toContain(DIMMED)
  })
})

const announced = html =>
  [...html.matchAll(/aria-label="([^"]+)"/g)].map(([, label]) => label)

describe('screenshot tool loading labels', () => {
  const preview = props =>
    announced(
      renderMarkup(
        <PreviewDisplay viewportWidth={1280} viewportHeight={800} {...props} />
      )
    )

  test('names the capture while it runs, then the image until it paints', () => {
    expect(preview({ isLoading: true })).toEqual([
      'Capturing screenshot',
      'Capturing screenshot'
    ])
    expect(
      preview({
        data: { screenshot: { url: 'https://cdn.example/shot.png' } }
      })
    ).toEqual(['Loading image', 'Loading image'])
  })

  test.each([
    [true, 'Recording animated screenshot'],
    [false, 'Loading video']
  ])('the recording says what it waits for (%s)', (isLoading, label) => {
    const html = renderMarkup(<LoadingPreview isLoading={isLoading} />)
    expect(announced(html)).toEqual([label, label])
    expect(html).toContain(`>${label}<`)
  })
})
