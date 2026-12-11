import React, { act } from 'react'
import { afterEach, expect, test, vi } from 'vitest'

import PdfViewer from '../../../../../src/components/elements/PdfViewer/PdfViewer'
import { mountInFakeDom } from '../../../../utils/fake-dom'

const PDFJS_STUB =
  'data:text/javascript,window.__pdfjsLib = globalThis.__pdfjsStub'

let page

afterEach(async () => {
  await page.unmount()
  vi.unstubAllGlobals()
})

test('a PDF that fails to load reports it and shows the error', async () => {
  const onError = vi.fn()
  const onLoad = vi.fn()
  vi.stubGlobal('__pdfjsStub', {
    GlobalWorkerOptions: {},
    version: 'test',
    getDocument: () => ({
      promise: Promise.reject(new Error('Missing PDF')),
      destroy: async () => {}
    })
  })
  vi.spyOn(URL, 'createObjectURL').mockReturnValue(PDFJS_STUB)
  vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {})
  page = await mountInFakeDom(
    <PdfViewer
      src='https://example.com/broken.pdf'
      onLoad={onLoad}
      onError={onError}
    />
  )
  await act(async () => {
    await new Promise(resolve => setTimeout(resolve, 50))
  })
  expect(onError).toHaveBeenCalledTimes(1)
  expect(onLoad).not.toHaveBeenCalled()
  expect(page.text()).toContain('Unable to display PDF preview')
})
