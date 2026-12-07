import { createElement } from 'react'
import { beforeAll, describe, expect, test, vi } from 'vitest'

import { HtmlToImageTool } from '../../../../../../src/components/pages/html-to-image/tool'
import { renderMarkup } from '../../../../../utils/render-markup'

const STATE = {
  html: '<h1>{{title}}</h1>',
  previewHtml: '<h1>Filled</h1>',
  options: { width: 1200, height: 630 },
  values: { title: 'Filled' },
  template: 'open-graph',
  generate: () => 'generate',
  pickTemplate: () => 'pick',
  changeValue: () => 'change'
}

const IMAGE_URL = {
  url: 'https://api.microlink.io/?url=x',
  mqlCode: { url: 'https://example.com/' },
  tooLarge: true,
  failed: true
}

const props = {}

const capture = name => received => {
  props[name] = received
  return null
}

vi.mock(
  '../../../../../../src/components/pages/html-to-image/tool/use-html-to-image',
  () => ({ useHtmlToImage: () => STATE })
)
vi.mock(
  '../../../../../../src/components/pages/html-to-image/tool/use-image-url',
  () => ({
    useImageUrl: (...args) => {
      props.useImageUrl = args
      return IMAGE_URL
    }
  })
)
vi.mock(
  '../../../../../../src/components/pages/html-to-image/tool/source-pane',
  () => ({ SourcePane: received => capture('SourcePane')(received) })
)
vi.mock(
  '../../../../../../src/components/pages/html-to-image/tool/output-pane',
  () => ({ OutputPane: received => capture('OutputPane')(received) })
)
vi.mock(
  '../../../../../../src/components/pages/html-to-image/tool/image-url-panel',
  () => ({ ImageUrlPanel: received => capture('ImageUrlPanel')(received) })
)
vi.mock(
  '../../../../../../src/components/pages/html-to-image/tool/template-gallery',
  () => ({ TemplateGallery: received => capture('TemplateGallery')(received) })
)

describe('HtmlToImageTool', () => {
  beforeAll(() => {
    renderMarkup(createElement(HtmlToImageTool))
  })

  test('the editor gets the template, the preview gets it with the values filled in', () => {
    expect(props.SourcePane.html).toBe(STATE.html)
    expect(props.OutputPane.html).toBe(STATE.previewHtml)
  })

  test('retrying in the preview and pressing Enter in a value field both generate', () => {
    expect(props.OutputPane.onRetry).toBe(STATE.generate)
    expect(props.ImageUrlPanel.onSubmit).toBe(STATE.generate)
  })

  test('the image URL is built from the template, the size and the values', () => {
    expect(props.useImageUrl).toEqual([STATE.html, STATE.options, STATE.values])
  })

  test('the image URL panel gets every field of the built URL and edits the values', () => {
    expect(props.ImageUrlPanel).toMatchObject({
      ...IMAGE_URL,
      html: STATE.html,
      values: STATE.values,
      changeValue: STATE.changeValue,
      onSubmit: STATE.generate
    })
  })
})
