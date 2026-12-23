import React from 'react'
import { expect, test, vi } from 'vitest'

import ContentArea from '../../../../../../src/components/patterns/MultiCodeEditor/interactive/content-area'
import { mountInFakeDom } from '../../../../../utils/fake-dom'
import { renderMarkup } from '../../../../../utils/render-markup'

const JSON_RESPONSE = {
  body: new TextEncoder().encode('{}'),
  headers: { 'content-type': 'application/json' }
}

const TEXT_RESPONSE = {
  ...JSON_RESPONSE,
  headers: { 'content-type': 'text/plain' }
}

const panelOf = html => {
  const [, id, labelledBy] = html.match(
    /role="tabpanel"[^>]*id="([^"]+)"[^>]*aria-labelledby="([^"]+)"/
  )
  return { id, labelledBy }
}

const VIEW_CASES = [
  ['code', JSON_RESPONSE],
  ['body', JSON_RESPONSE],
  ['body', TEXT_RESPONSE],
  ['headers', JSON_RESPONSE]
]

const renderView = (view, responseData, viewsId) =>
  renderMarkup(
    <ContentArea
      viewsId={viewsId}
      activeView={view}
      code=''
      setCode={() => {}}
      responseData={responseData}
      language='Node.js'
      codeSnippets={{}}
    />
  )

test.each(VIEW_CASES)(
  'the %s view renders the panel its tab controls',
  (view, responseData) => {
    expect(panelOf(renderView(view, responseData, 'editor'))).toEqual({
      id: `editor-tabpanel-${view}`,
      labelledBy: `editor-view-button-${view}`
    })
  }
)

test.each(VIEW_CASES)(
  'the %s view is a plain group when no tabs are shown',
  (view, responseData) => {
    const html = renderView(view, responseData, null)
    expect(html).toContain('role="group"')
    expect(html).not.toMatch(/tabpanel|aria-labelledby|view-button/)
  }
)

const IMAGE_RESPONSE = {
  body: new Uint8Array([1, 2, 3]),
  headers: { 'content-type': 'image/png' }
}

const DECODES_IMAGES = {
  enhance: node => {
    node.decode = async () => {}
  }
}

test('an image shows in its panel once it has a URL, and frees it on unmount', async () => {
  expect(renderView('body', IMAGE_RESPONSE, 'editor')).toBe('')

  const revoke = vi.fn()
  vi.stubGlobal(
    'URL',
    Object.assign(class extends URL {}, {
      createObjectURL: () => 'blob:image',
      revokeObjectURL: revoke
    })
  )
  const page = await mountInFakeDom(
    <ContentArea
      viewsId='editor'
      activeView='body'
      code=''
      setCode={() => {}}
      responseData={IMAGE_RESPONSE}
      language='Node.js'
      codeSnippets={{}}
    />,
    DECODES_IMAGES
  )
  const [panel] = page.all(node => node.attributes.role === 'tabpanel')
  const [image] = page.all(node => node.nodeName === 'IMG')
  expect(image.attributes.src).toBe('blob:image')
  expect(panel.contains(image)).toBe(true)
  await page.unmount()
  expect(revoke).toHaveBeenCalledWith('blob:image')
  vi.unstubAllGlobals()
})

test.each([
  ['no content type', {}],
  ['no headers', undefined]
])('a response with %s reports its size instead of failing', (_, headers) => {
  const html = renderView('body', { ...IMAGE_RESPONSE, headers }, 'editor')
  expect(html).toContain('Size: 3 bytes')
})
