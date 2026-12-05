import { act, createElement } from 'react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import { trackEvent } from 'helpers/gtag'
import {
  EMPTY_HTML,
  RENDER_FAILED,
  useHtmlToImage
} from '../../../../../../src/components/pages/html-to-image/tool/use-html-to-image'
import {
  DEFAULT_TEMPLATE,
  TEMPLATES
} from '../../../../../../src/components/pages/html-to-image/templates'
import { GENERATE_EVENT } from '../../../../../../src/components/pages/html-to-image/shared'
import { createHeadlessRoot } from '../../../../../utils/headless-root'

vi.mock('helpers/html-to-image', async importOriginal => ({
  ...(await importOriginal()),
  renderHtml: (html, options, values, control) =>
    globalThis.__renderHtml(html, options, values, control)
}))

vi.mock('helpers/gtag', () => ({ trackEvent: vi.fn() }))

const IMAGE = { src: 'data:image/png;base64,AAA', format: 'png' }
const OTHER_IMAGE = { src: 'data:image/png;base64,BBB', format: 'png' }

describe('useHtmlToImage', () => {
  let root
  let view
  let requests

  const Probe = () => {
    view = useHtmlToImage()
    return null
  }

  const mount = () => act(async () => root.render(createElement(Probe)))
  const run = fn =>
    act(async () => {
      fn()
    })
  const settle = (index, how, value) =>
    act(async () => requests[index][how](value))

  beforeEach(() => {
    requests = []
    vi.stubGlobal(
      '__renderHtml',
      (html, options, values, control) =>
        new Promise((resolve, reject) =>
          requests.push({
            html,
            options,
            values,
            signal: control?.signal,
            resolve,
            reject
          })
        )
    )
    root = createHeadlessRoot({ window: { location: { search: '' } } })
  })

  afterEach(async () => {
    await act(async () => root.unmount())
    vi.unstubAllGlobals()
    vi.clearAllMocks()
  })

  test('opens the template named in the URL', async () => {
    vi.stubGlobal('location', {
      search: '?template=launch',
      href: 'https://microlink.io/tools/html-to-image?template=launch'
    })
    await mount()
    const launch = TEMPLATES.find(({ value }) => value === 'launch')
    expect(view.template).toBe('launch')
    expect(view.html).toBe(launch.html)
  })

  test('ignores a template in the URL that does not exist', async () => {
    vi.stubGlobal('location', { search: '?template=nope', href: '' })
    await mount()
    expect(view.template).toBe(DEFAULT_TEMPLATE.value)
  })

  test('picking a template writes it to the URL without adding history', async () => {
    const replaceState = vi.fn()
    vi.stubGlobal('location', {
      search: '',
      href: 'https://microlink.io/tools/html-to-image#tool'
    })
    vi.stubGlobal('history', { state: null, replaceState })
    await mount()
    await run(() => view.pickTemplate('quote'))
    expect(replaceState).toHaveBeenCalledWith(
      null,
      '',
      'https://microlink.io/tools/html-to-image?template=quote#tool'
    )
  })

  test('an unknown template changes neither the state nor the URL', async () => {
    const replaceState = vi.fn()
    vi.stubGlobal('location', { search: '', href: 'https://microlink.io/' })
    vi.stubGlobal('history', { state: null, replaceState })
    await mount()
    await run(() => view.pickTemplate('nope'))
    expect(view.template).toBe(DEFAULT_TEMPLATE.value)
    expect(replaceState).not.toHaveBeenCalled()
  })

  test('starts from the social card template at its size', async () => {
    await mount()
    expect(view.html).toBe(DEFAULT_TEMPLATE.html)
    expect(view.template).toBe(DEFAULT_TEMPLATE.value)
    expect(view.options).toEqual({
      width: 1200,
      height: 630,
      scale: 2,
      format: 'png',
      fullPage: false
    })
    expect(view.isLoading).toBe(false)
  })

  test('asks for HTML when the field is empty', async () => {
    await mount()
    await run(() => view.changeHtml('   '))
    await run(() => view.generate())
    expect(view.inputError).toBe(EMPTY_HTML)
    expect(requests).toHaveLength(0)
    expect(trackEvent).not.toHaveBeenCalled()
  })

  test('renders the HTML with the chosen options', async () => {
    await mount()
    await run(() => view.changeOption('format', 'jpeg'))
    await run(() => view.generate())
    expect(view.isLoading).toBe(true)
    expect(trackEvent).toHaveBeenCalledWith(GENERATE_EVENT)
    expect(requests[0].html).toBe(DEFAULT_TEMPLATE.html)
    expect(requests[0].options).toMatchObject({ format: 'jpeg', scale: 2 })
    expect(requests[0].values).toEqual(DEFAULT_TEMPLATE.variables)

    await settle(0, 'resolve', IMAGE)
    expect(view.image).toBe(IMAGE)
    expect(view.isLoading).toBe(false)
  })

  test('shows the render error and stops loading', async () => {
    await mount()
    await run(() => view.generate())
    await settle(0, 'reject', { code: 'EHTMLRENDER', message: 'boom' })
    expect(view.error).toMatchObject({ code: 'EHTMLRENDER', message: 'boom' })
    expect(view.isLoading).toBe(false)
  })

  test('dismissing the error closes it and keeps the HTML', async () => {
    await mount()
    const html = view.html
    await run(() => view.generate())
    await settle(0, 'reject', { code: 'EHTMLRENDER', message: 'boom' })
    await run(() => view.dismissError())
    expect(view.error).toBe(null)
    expect(view.html).toBe(html)
  })

  test('falls back to a plain message when the error has none', async () => {
    await mount()
    await run(() => view.generate())
    await settle(0, 'reject', {})
    expect(view.error.message).toBe(RENDER_FAILED)
  })

  test('generating again while a render is running sends nothing new', async () => {
    await mount()
    await run(() => view.generate())
    await run(() => view.generate())
    expect(requests).toHaveLength(1)
    expect(trackEvent).toHaveBeenCalledTimes(1)
  })

  test('a render started after an edit wins over the slower older one', async () => {
    await mount()
    await run(() => view.generate())
    await run(() => view.changeOption('format', 'jpeg'))
    await run(() => view.generate())
    await settle(1, 'resolve', OTHER_IMAGE)
    await settle(0, 'resolve', IMAGE)
    expect(view.image).toBe(OTHER_IMAGE)
    expect(view.isLoading).toBe(false)
  })

  test('the stale render never clears the newer spinner', async () => {
    await mount()
    await run(() => view.generate())
    await run(() => view.changeOption('format', 'jpeg'))
    await run(() => view.generate())
    await settle(0, 'reject', { message: 'late' })
    expect(view.isLoading).toBe(true)
    expect(view.error).toBe(null)
  })

  test('editing the HTML drops the image and an in-flight render', async () => {
    await mount()
    await run(() => view.generate())
    await run(() => view.changeHtml('<h1>New</h1>'))
    expect(view.isLoading).toBe(false)
    expect(view.template).toBe(null)
    await settle(0, 'resolve', IMAGE)
    expect(view.image).toBe(null)
  })

  test('an edit cancels the render in flight before it is sent', async () => {
    await mount()
    await run(() => view.generate())
    expect(requests[0].signal.aborted).toBe(false)
    await run(() => view.changeOption('format', 'jpeg'))
    expect(requests[0].signal.aborted).toBe(true)
    await run(() => view.generate())
    await run(() => view.changeHtml('<p>edited</p>'))
    expect(requests[1].signal.aborted).toBe(true)
  })

  test('changing an option drops the rendered image', async () => {
    await mount()
    await run(() => view.generate())
    await settle(0, 'resolve', IMAGE)
    await run(() => view.changeOption('scale', 1))
    expect(view.image).toBe(null)
    expect(view.options.scale).toBe(1)
  })

  test('a size preset sets width and height together and drops the image', async () => {
    await mount()
    await run(() => view.generate())
    await settle(0, 'resolve', IMAGE)
    await run(() => view.changeSize({ width: 1080, height: 1920 }))
    expect(view.options).toMatchObject({ width: 1080, height: 1920 })
    expect(view.image).toBe(null)
  })

  test('picking a template loads its HTML and size', async () => {
    const receipt = TEMPLATES.find(({ value }) => value === 'receipt')
    await mount()
    await run(() => view.changeOption('format', 'jpeg'))
    await run(() => view.pickTemplate('receipt'))
    expect(view.html).toBe(receipt.html)
    expect(view.template).toBe('receipt')
    expect(view.options).toMatchObject({
      ...receipt.options,
      format: 'jpeg'
    })
  })

  test('starts with the values of the default template filled into the preview', async () => {
    await mount()
    expect(view.values).toEqual(DEFAULT_TEMPLATE.variables)
    expect(view.previewHtml).toContain(
      `<h1>${DEFAULT_TEMPLATE.variables.title}</h1>`
    )
    expect(view.previewHtml).not.toMatch(/{{\s*\w+\s*}}/)
  })

  test('changing a value updates the preview, drops the image and renders with it', async () => {
    await mount()
    await run(() => view.generate())
    await settle(0, 'resolve', IMAGE)
    await run(() => view.changeValue('title', 'A <new> title'))
    expect(view.image).toBe(null)
    expect(view.previewHtml).toContain('<h1>A &#60;new&#62; title</h1>')
    await run(() => view.generate())
    expect(requests[1].values).toMatchObject({ title: 'A <new> title' })
  })

  test('changing a value cancels the render in flight', async () => {
    await mount()
    await run(() => view.generate())
    await run(() => view.changeValue('title', 'Next'))
    expect(requests[0].signal.aborted).toBe(true)
  })

  test('picking a template replaces the values with its own', async () => {
    const quote = TEMPLATES.find(({ value }) => value === 'quote')
    await mount()
    await run(() => view.changeValue('title', 'Mine'))
    await run(() => view.pickTemplate('quote'))
    expect(view.values).toEqual(quote.variables)
  })

  test('a placeholder typed into the HTML stays visible until it gets a value, and a cleared value renders empty', async () => {
    await mount()
    await run(() => view.changeHtml('<h1>{{headline}}</h1>'))
    expect(view.previewHtml).toBe('<h1>{{headline}}</h1>')
    await run(() => view.changeValue('headline', 'Hi'))
    expect(view.previewHtml).toBe('<h1>Hi</h1>')
    await run(() => view.changeValue('headline', ''))
    expect(view.previewHtml).toBe('<h1></h1>')
  })

  test('a replaced image releases its blob URL, and so does a superseded render', async () => {
    const revoke = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {})
    await mount()
    await run(() => view.generate())
    await settle(0, 'resolve', IMAGE)
    await run(() => view.changeValue('title', 'Next'))
    expect(revoke).toHaveBeenCalledWith(IMAGE.src)
    await run(() => view.generate())
    await run(() => view.changeValue('title', 'Again'))
    await settle(1, 'resolve', OTHER_IMAGE)
    expect(revoke).toHaveBeenCalledWith(OTHER_IMAGE.src)
    revoke.mockRestore()
  })

  test('a render still pending when the tool unmounts is aborted and its blob URL released', async () => {
    const revoke = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {})
    await mount()
    await run(() => view.generate())
    const pending = requests[0]
    await act(async () => root.unmount())
    expect(pending.signal.aborted).toBe(true)
    await act(async () => pending.resolve(IMAGE))
    expect(revoke).toHaveBeenCalledWith(IMAGE.src)
    root = createHeadlessRoot({ window: { location: { search: '' } } })
    revoke.mockRestore()
  })

  test('ignores an unknown template', async () => {
    await mount()
    await run(() => view.pickTemplate('nope'))
    expect(view.template).toBe(DEFAULT_TEMPLATE.value)
  })
})
