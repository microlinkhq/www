import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { ThemeProvider } from 'styled-components'
import { describe, expect, test } from 'vitest'

import themeSpec from '../../../../../../src/theme'

import {
  describeImage,
  fitScale,
  OutputPane,
  statusMessage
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

  test('an error opens the shared error dialog over the preview', () => {
    const markup = render({
      error: { code: 'EFATAL', message: 'The browser crashed.' }
    })
    expect(markup).toContain('Live preview of your HTML')
    expect(markup).toContain('role="dialog"')
    expect(markup).toContain('aria-label="Dismiss error"')
    expect(markup.indexOf('Live preview of your HTML')).toBeLessThan(
      markup.indexOf('role="dialog"')
    )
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
