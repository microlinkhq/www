import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { ServerLocation } from '@gatsbyjs/reach-router'
import { ThemeProvider } from 'styled-components'
import { describe, expect, test } from 'vitest'

import { ErrorModal } from '../../../../../../src/components/patterns/ApiError/ErrorModal'
import themeSpec from '../../../../../../src/theme'

import {
  describeImage,
  fitScale,
  OutputPane,
  PREVIEW_HEIGHT_SOURCE,
  heightForPreview,
  listenForPreviewHeight,
  previewFitSize,
  previewFrameHeight,
  readPreviewHeight,
  statusMessage,
  withContentHeightProbe
} from '../../../../../../src/components/pages/html-to-image/tool/output-pane'

const STAGE = { width: 600, height: 500 }

describe('fitScale', () => {
  test('a landscape card is limited by the pane width', () => {
    expect(fitScale({ width: 1200, height: 630 }, STAGE)).toBe(0.5)
  })

  test('a portrait story is limited by the pane height, so it never overflows', () => {
    const scale = fitScale({ width: 1080, height: 1920 }, STAGE)
    expect(1920 * scale).toBeCloseTo(STAGE.height)
    expect(1080 * scale).toBeLessThan(STAGE.width)
  })

  test('a capture without a height fits the width and scrolls', () => {
    expect(fitScale({ width: 1200, height: null }, STAGE)).toBe(0.5)
  })

  test('small content is never upscaled', () => {
    expect(fitScale({ width: 300, height: 200 }, STAGE)).toBe(1)
  })

  test('an unmeasured pane hides the preview instead of guessing', () => {
    expect(
      fitScale({ width: 1200, height: 630 }, { width: 0, height: 0 })
    ).toBe(0)
  })

  test('a pane with width and no height still fits the width', () => {
    expect(
      fitScale({ width: 1200, height: 630 }, { width: 600, height: 0 })
    ).toBe(0.5)
  })
})

describe('previewFrameHeight', () => {
  test('uses the measured document once fit height has a number', () => {
    expect(previewFrameHeight(true, 900, 630)).toBe(900)
  })

  test('keeps the preset until a measurement arrives, and whenever fit height is off', () => {
    expect(previewFrameHeight(true, null, 630)).toBe(630)
    expect(previewFrameHeight(false, 900, 630)).toBe(630)
  })
})

describe('previewFitSize', () => {
  test('fit height drops the viewport height so the preview fits by width', () => {
    expect(previewFitSize(true, 1200, 630)).toEqual({
      width: 1200,
      height: null
    })
  })

  test('a fixed frame keeps its height', () => {
    expect(previewFitSize(false, 1200, 630)).toEqual({
      width: 1200,
      height: 630
    })
  })
})

describe('listenForPreviewHeight', () => {
  test('listens only while fit height is on', () => {
    expect(listenForPreviewHeight(true)).toBe(true)
    expect(listenForPreviewHeight(false)).toBe(false)
  })
})

describe('heightForPreview', () => {
  const measurement = { source: '<p>Hi</p>', fullPage: true, height: 900 }

  test('uses a measurement that belongs to this preview', () => {
    expect(heightForPreview(measurement, '<p>Hi</p>', true)).toBe(900)
  })

  test('drops a measurement from other HTML or another fit mode', () => {
    expect(heightForPreview(measurement, '<p>Bye</p>', true)).toBeNull()
    expect(heightForPreview(measurement, '<p>Hi</p>', false)).toBeNull()
    expect(heightForPreview(null, '<p>Hi</p>', true)).toBeNull()
  })
})

describe('readPreviewHeight', () => {
  const frame = {}
  const message = height => ({
    source: frame,
    data: { source: PREVIEW_HEIGHT_SOURCE, height }
  })

  test('reads a height posted by the preview frame', () => {
    expect(readPreviewHeight(message(240.2), frame)).toBe(241)
  })

  test('caps a height that would blow up the page', () => {
    expect(readPreviewHeight(message(50000), frame)).toBe(20000)
  })

  test('ignores another window, another source, and a non positive height', () => {
    expect(readPreviewHeight(message(240), {})).toBeNull()
    expect(
      readPreviewHeight(
        { source: frame, data: { source: 'other', height: 240 } },
        frame
      )
    ).toBeNull()
    expect(readPreviewHeight(message(0), frame)).toBeNull()
    expect(readPreviewHeight(message(Number.NaN), frame)).toBeNull()
  })
})

describe('withContentHeightProbe', () => {
  test('adds the height probe before a body close, or after a fragment', () => {
    expect(withContentHeightProbe('<body><p>Hi</p></body>')).toContain(
      '</script></body>'
    )
    const fragment = withContentHeightProbe('<p>Hi</p>')
    expect(fragment).toContain(PREVIEW_HEIGHT_SOURCE)
    expect(fragment).toContain('querySelectorAll')
    expect(fragment).toContain('marginBottom')
    expect(fragment).toContain('requestAnimationFrame')
    expect(fragment).toContain("tagName !== 'SCRIPT'")
    expect(fragment).toContain('overflow')
    expect(fragment).toContain('ResizeObserver')
  })
})

describe('describeImage', () => {
  test('formats the pixel size and the format', () => {
    expect(describeImage({ width: 2400, height: 1260, format: 'png' })).toBe(
      '2,400 × 1,260 px · PNG'
    )
  })

  test('a capture without a height reports only its width', () => {
    expect(describeImage({ width: 2160, height: null, format: 'webp' })).toBe(
      '2,160 px wide · WebP'
    )
  })
})

describe('statusMessage', () => {
  test('loading wins over a stale image', () => {
    expect(
      statusMessage({ image: { width: 1, height: 1 }, isLoading: true })
    ).toBe('Rendering in a real browser…')
  })

  test('is empty while editing', () => {
    expect(statusMessage({})).toBe('')
  })

  test('an error wins over a stale image', () => {
    expect(
      statusMessage({
        error: { code: 'EHTMLTOOLARGE' },
        image: { width: 2400, height: 1260, format: 'png' }
      })
    ).toBe('HTML too large')
  })

  test('loading wins over an error', () => {
    expect(
      statusMessage({
        isLoading: true,
        error: { code: 'EHTMLRENDER' }
      })
    ).toBe('Rendering in a real browser…')
  })

  test('names a finished image', () => {
    expect(
      statusMessage({ image: { width: 2400, height: 1260, format: 'png' } })
    ).toBe('Image ready: 2,400 × 1,260 px · PNG')
  })
})

describe('OutputPane', () => {
  const render = props =>
    renderToStaticMarkup(
      createElement(
        ServerLocation,
        { url: '/tools/html-to-image' },
        createElement(
          ThemeProvider,
          { theme: themeSpec },
          createElement(OutputPane, {
            html: '<h1>Hi</h1>',
            options: { width: 1200, height: 630, scale: 2, format: 'png' },
            image: null,
            error: null,
            isLoading: false,
            changeOption: () => {},
            changeSize: () => {},
            dismissError: () => {},
            ...props
          })
        )
      )
    )

  test('an error opens the shared error dialog over the preview', () => {
    const markup = render({
      error: { code: 'EFATAL', message: 'The browser crashed.' },
      onRetry: () => {}
    })
    expect(markup).toContain('Live preview of your HTML')
    expect(markup).toContain('role="dialog"')
    expect(markup).toContain('aria-label="Dismiss error"')
    expect(markup).toContain('Try again')
    expect(markup.indexOf('Live preview of your HTML')).toBeLessThan(
      markup.indexOf('role="dialog"')
    )
  })

  test('a retryable error without a handler has no retry button', () => {
    const markup = render({
      error: { code: 'EFATAL', message: 'The browser crashed.' }
    })
    expect(markup).not.toContain('Try again')
  })

  test('an error that should not be retried has no retry button', () => {
    const markup = render({
      error: { code: 'EHTMLTOOLARGE', message: 'too big' },
      onRetry: () => {}
    })
    expect(markup).not.toContain('Try again')
  })

  test('a keyless rate limit offers the upgrade instead of retry', () => {
    const markup = render({
      error: { code: 'ERATE' },
      onRetry: () => {}
    })
    expect(markup).toContain('Daily limit reached')
    expect(markup).not.toContain('Try again')
  })

  test('a rate limit without a source stays an error, not an upgrade', () => {
    const markup = renderToStaticMarkup(
      createElement(
        ServerLocation,
        { url: '/tools/html-to-image' },
        createElement(
          ThemeProvider,
          { theme: themeSpec },
          createElement(ErrorModal, {
            error: { code: 'ERATE', message: 'limited' },
            setError: () => {},
            errorModalRef: { current: null },
            onRetry: () => {}
          })
        )
      )
    )
    expect(markup).not.toContain('Daily limit reached')
    expect(markup).not.toContain('Try again')
  })

  test('fit height previews the document, not only the viewport', () => {
    const markup = render({
      options: {
        width: 1200,
        height: 630,
        scale: 2,
        format: 'png',
        fullPage: true
      }
    })
    expect(markup).toContain(PREVIEW_HEIGHT_SOURCE)
  })

  test('without an error there is no dialog', () => {
    expect(render({})).not.toContain('role="dialog"')
  })

  test('the idle preview is hidden until the pane is measured', () => {
    const markup = render({})
    expect(markup).toContain('Live preview. Generate to render it in Chrome.')
    expect(markup).toContain('visibility:hidden')
    expect(markup).not.toContain('visibility:visible')
  })

  test('loading is announced in the status and the footer', () => {
    const markup = render({ isLoading: true })
    expect(markup.split('Rendering in a real browser…')).toHaveLength(3)
  })

  test('a rendered image replaces the preview and can be downloaded', () => {
    const markup = render({
      image: {
        src: 'data:image/png;base64,AAA',
        format: 'png',
        width: 2400,
        height: 1260
      }
    })
    expect(markup).toContain('Image ready: 2,400 × 1,260 px · PNG')
    expect(markup).toContain('download="html-to-image.png"')
    expect(markup).not.toContain('Live preview of your HTML')
    expect(markup).not.toContain('Live preview. Generate')
  })
})
