import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { ServerLocation } from '@gatsbyjs/reach-router'
import { ThemeProvider } from 'styled-components'
import { runInNewContext } from 'node:vm'
import { describe, expect, test, vi } from 'vitest'

import { ErrorModal } from '../../../../../../src/components/patterns/ApiError/ErrorModal'
import themeSpec from '../../../../../../src/theme'
import { MEASURE_CONTENT_HEIGHT } from '../../../../../../src/helpers/html-render-page'

import {
  describeImage,
  fitScale,
  frameVisibility,
  OutputPane,
  PREVIEW_HEIGHT_SOURCE,
  heightForPreview,
  measurementFromPreview,
  pinViewportHeight,
  previewFitSize,
  previewFrameHeight,
  probeIdIn,
  readPreviewHeight,
  statusMessage,
  withContentHeightProbe
} from '../../../../../../src/components/pages/html-to-image/tool/output-pane'

const STAGE = { width: 600, height: 500 }
const VIEWPORT = { width: 1200, height: 600 }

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

describe('frameVisibility', () => {
  test('a measured preview is shown and an unmeasured one stays hidden', () => {
    expect(frameVisibility(0.5)).toBe('visible')
    expect(frameVisibility(0)).toBe('hidden')
  })
})

describe('measurementFromPreview', () => {
  const document = '<p>card</p>'
  const current = { document, height: 240 }

  test('a posted height replaces the previous measurement', () => {
    expect(measurementFromPreview(current, 900, document)).toEqual({
      document,
      height: 900
    })
  })

  test('a rejected message keeps the height already measured', () => {
    expect(measurementFromPreview(current, null, document)).toBe(current)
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

describe('heightForPreview', () => {
  const measurement = { document: '<p>Hi</p><script>', height: 900 }

  test('uses a measurement taken from this exact preview document', () => {
    expect(heightForPreview(measurement, '<p>Hi</p><script>')).toBe(900)
  })

  test('drops a measurement from other HTML, another size or fit mode', () => {
    expect(heightForPreview(measurement, '<p>Bye</p><script>')).toBeNull()
    expect(heightForPreview(null, '<p>Hi</p><script>')).toBeNull()
  })
})

describe('readPreviewHeight', () => {
  const frame = {}
  const document = withContentHeightProbe('<p>Hi</p>', VIEWPORT)
  const id = probeIdIn(document)
  const message = (height, messageId = id) => ({
    source: frame,
    data: { source: PREVIEW_HEIGHT_SOURCE, id: messageId, height }
  })

  test('reads a height posted by this preview', () => {
    expect(readPreviewHeight(message(240.2), frame, document)).toBe(241)
  })

  test('caps a height that would blow up the page', () => {
    expect(readPreviewHeight(message(50000), frame, document)).toBe(20000)
  })

  test('ignores another window, another source, and a height that is not a positive finite number', () => {
    expect(readPreviewHeight(message(240), {}, document)).toBeNull()
    expect(
      readPreviewHeight(
        { source: frame, data: { source: 'other', id, height: 240 } },
        frame,
        document
      )
    ).toBeNull()
    expect(readPreviewHeight(message(0), frame, document)).toBeNull()
    expect(readPreviewHeight(message(-1), frame, document)).toBeNull()
    expect(readPreviewHeight(message(Number.NaN), frame, document)).toBeNull()
    expect(
      readPreviewHeight(message(Number.POSITIVE_INFINITY), frame, document)
    ).toBeNull()
  })

  test('ignores a height measured for different HTML', () => {
    const other = withContentHeightProbe('<p>Bye</p>', VIEWPORT)
    expect(probeIdIn(other)).not.toBe(id)
    expect(
      readPreviewHeight(message(240, probeIdIn(other)), frame, document)
    ).toBeNull()
  })
})

describe('pinViewportHeight', () => {
  test('turns viewport height units into pixels of the chosen size', () => {
    expect(
      pinViewportHeight(
        '<style>.a{min-height:100vh;top:-.5vh;height:calc(50dvh - 8px)}</style>',
        VIEWPORT
      )
    ).toBe(
      '<style>.a{min-height:600px;top:-3px;height:calc(300px - 8px)}</style>'
    )
  })

  test('vmin and vmax follow the shorter and longer side', () => {
    expect(
      pinViewportHeight(
        '<style>.a{width:10vmin;height:10VMAX}</style>',
        VIEWPORT
      )
    ).toBe('<style>.a{width:60px;height:120px}</style>')
  })

  test('pins inline styles too, with either quote', () => {
    expect(
      pinViewportHeight(
        '<div style="height:20vh"></div><p style=\'top:1svh\'></p>',
        VIEWPORT
      )
    ).toBe('<div style="height:120px"></div><p style=\'top:6px\'></p>')
  })

  test('leaves text and width units alone', () => {
    const html = '<p>Set it to 100vh.</p><style>.a{width:50vw}</style>'
    expect(pinViewportHeight(html, VIEWPORT)).toBe(html)
  })

  test('lvh uses the viewport height', () => {
    expect(pinViewportHeight('<style>.a{height:10lvh}</style>', VIEWPORT)).toBe(
      '<style>.a{height:60px}</style>'
    )
  })

  test('vmin follows the width when that side is shorter', () => {
    expect(
      pinViewportHeight('<style>.a{width:10vmin}</style>', {
        width: 400,
        height: 800
      })
    ).toBe('<style>.a{width:40px}</style>')
  })

  test('leaves units in scripts, comments, titles and textarea text', () => {
    const html = [
      '<script>var x = \' style="height:100vh"\'</script>',
      '<!-- <div style="height:100vh"></div> -->',
      '<title> style="height:100vh"</title>',
      '<textarea> style="height:100vh"</textarea>',
      '<SCRIPT>var x = \' style="height:100vh"\'</SCRIPT>'
    ].join('')
    expect(pinViewportHeight(html, VIEWPORT)).toBe(html)
  })

  test('pins a textarea attribute and leaves the text the visitor would edit', () => {
    expect(
      pinViewportHeight(
        '<textarea STYLE="height:100vh"> style="height:50vh"</textarea>',
        VIEWPORT
      )
    ).toBe('<textarea STYLE="height:600px"> style="height:50vh"</textarea>')
  })

  test('an unclosed comment or script keeps the units inside it', () => {
    const comment = '<!-- <div style="height:100vh">'
    const script = '<script>var x = \' style="height:100vh"\''
    expect(pinViewportHeight(comment, VIEWPORT)).toBe(comment)
    expect(pinViewportHeight(script, VIEWPORT)).toBe(script)
  })

  test('an unclosed style is still pinned', () => {
    expect(pinViewportHeight('<style>.a{height:10vh}', VIEWPORT)).toBe(
      '<style>.a{height:60px}'
    )
  })

  test('uppercase style tags are pinned', () => {
    expect(pinViewportHeight('<STYLE>.a{height:10vh}</STYLE>', VIEWPORT)).toBe(
      '<STYLE>.a{height:60px}</STYLE>'
    )
  })

  test('a comment marker inside an attribute does not hide the style', () => {
    expect(
      pinViewportHeight(
        '<div title="<!-- note" style="height:100vh"></div><style>.a{height:10vh}</style>',
        VIEWPORT
      )
    ).toBe(
      '<div title="<!-- note" style="height:600px"></div><style>.a{height:60px}</style>'
    )
    expect(
      pinViewportHeight(
        '<div title="<!-- note" style="height:10vh" ></div>',
        VIEWPORT
      )
    ).toBe('<div title="<!-- note" style="height:60px" ></div>')
  })

  test('a raw element keeps its text when the start tag is not quoted', () => {
    expect(
      pinViewportHeight(
        '<script src=https://host/a.js?v=1>var x = "<!--"</script><style>.a{height:10vh}</style>',
        VIEWPORT
      )
    ).toBe(
      '<script src=https://host/a.js?v=1>var x = "<!--"</script><style>.a{height:60px}</style>'
    )
    expect(
      pinViewportHeight(
        '<script src=app.js />var x = "<!--"</script><style>.a{height:10vh}</style>',
        VIEWPORT
      )
    ).toBe(
      '<script src=app.js />var x = "<!--"</script><style>.a{height:60px}</style>'
    )
    expect(
      pinViewportHeight(
        '<style />.a{height:10vh}</style><p>100vh</p>',
        VIEWPORT
      )
    ).toBe('<style />.a{height:60px}</style><p>100vh</p>')
    expect(
      pinViewportHeight(
        '<title />100vh</title><style>.a{height:10vh}</style>',
        VIEWPORT
      )
    ).toBe('<title />100vh</title><style>.a{height:60px}</style>')
    expect(
      pinViewportHeight(
        '<textarea />100vh</textarea><p style="height:10vh"></p>',
        VIEWPORT
      )
    ).toBe('<textarea />100vh</textarea><p style="height:60px"></p>')
  })

  test('a space before the end of a tag still bounds the region', () => {
    expect(
      pinViewportHeight(
        '<style >.a{height:10vh}</style ><p>100vh</p>',
        VIEWPORT
      )
    ).toBe('<style >.a{height:60px}</style ><p>100vh</p>')
    expect(
      pinViewportHeight(
        '<script >var x = "100vh"</script ><style>.a{height:10vh}</style>',
        VIEWPORT
      )
    ).toBe('<script >var x = "100vh"</script ><style>.a{height:60px}</style>')
    expect(
      pinViewportHeight(
        '<title >100vh</title ><style>.a{height:10vh}</style>',
        VIEWPORT
      )
    ).toBe('<title >100vh</title ><style>.a{height:60px}</style>')
    expect(
      pinViewportHeight(
        '<textarea >100vh</textarea ><p style="height:10vh"></p>',
        VIEWPORT
      )
    ).toBe('<textarea >100vh</textarea ><p style="height:60px"></p>')
  })
})

describe('withContentHeightProbe', () => {
  const runProbe = html => {
    const script = html.match(/<script>([\s\S]*?)<\/script>/)[1]
    const listeners = {}
    const postMessage = vi.fn()
    const node = { tagName: 'DIV', parentElement: null }
    node.getBoundingClientRect = () => ({ bottom: 700 })
    const body = { ...node, tagName: 'BODY', querySelectorAll: () => [node] }
    runInNewContext(script, {
      window: {
        scrollY: 0,
        addEventListener: (type, fn) => (listeners[type] = fn)
      },
      document: { body, fonts: { ready: Promise.resolve() } },
      parent: { postMessage },
      getComputedStyle: () => ({
        marginBottom: '0',
        overflow: 'visible',
        overflowY: 'visible'
      })
    })
    return { listeners, postMessage }
  }

  test('adds the probe before a body close, or after a fragment', () => {
    expect(withContentHeightProbe('<body><p>Hi</p></body>', VIEWPORT)).toMatch(
      /<\/script><\/body>$/
    )
    expect(withContentHeightProbe('<p>Hi</p>', VIEWPORT)).toMatch(
      /^<p>Hi<\/p><style>/
    )
  })

  test('measures with the same code as the server render', () => {
    expect(withContentHeightProbe('<p>Hi</p>', VIEWPORT)).toContain(
      MEASURE_CONTENT_HEIGHT
    )
  })

  test('posts one height after load and fonts, never on resize', async () => {
    const { listeners, postMessage } = runProbe(
      withContentHeightProbe('<p>Hi</p>', VIEWPORT)
    )
    expect(Object.keys(listeners)).toEqual(['load'])
    expect(postMessage).not.toHaveBeenCalled()
    listeners.load()
    await Promise.resolve()
    await Promise.resolve()
    expect(postMessage).toHaveBeenCalledTimes(1)
    expect(postMessage).toHaveBeenCalledWith(
      {
        source: PREVIEW_HEIGHT_SOURCE,
        id: probeIdIn(withContentHeightProbe('<p>Hi</p>', VIEWPORT)),
        height: 700
      },
      '*'
    )
  })

  test('keeps vh and the root height at the chosen size once the frame grows', () => {
    const probed = withContentHeightProbe(
      '<style>html,body{height:100%}.a{height:100vh}</style>',
      VIEWPORT
    )
    expect(probed).toContain('.a{height:600px}')
    expect(probed).toContain('html{max-height:600px!important}')
    expect(probed).not.toMatch(/ResizeObserver|requestAnimationFrame/)
  })
})

describe('describeImage', () => {
  test('formats the pixel size and the format', () => {
    expect(describeImage({ width: 2400, height: 1260, format: 'png' })).toBe(
      '2,400 × 1,260 px · PNG'
    )
  })

  test('a capture without a height reports only its width', () => {
    expect(describeImage({ width: 2160, height: null, format: 'jpeg' })).toBe(
      '2,160 px wide · JPG'
    )
  })

  test('names a jpeg as JPG', () => {
    expect(describeImage({ width: 100, height: 80, format: 'jpeg' })).toBe(
      '100 × 80 px · JPG'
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

  test('a size outside the presets is shown as custom', () => {
    const markup = render({
      options: { width: 600, height: 400, scale: 1, format: 'png' }
    })
    expect(markup).toContain('Custom · 600 × 400')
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
