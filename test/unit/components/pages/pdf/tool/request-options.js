import { describe, expect, test } from 'vitest'

import { getRequestOptions } from '../../../../../../src/components/pages/pdf/tool/request-options'

const OPTIONS = {
  format: 'A4',
  landscape: false,
  mediaType: 'screen',
  scale: '0.6',
  margin: '',
  width: '',
  height: '',
  pageFrom: '',
  pageTo: '',
  adblock: true,
  cache: true,
  waitForLoad: false
}

describe('PDF request options', () => {
  test('leaves out empty settings', () => {
    expect(getRequestOptions(OPTIONS)).toEqual({
      meta: false,
      pdf: { format: 'A4', landscape: false, scale: 0.6 },
      screenshot: true,
      adblock: true,
      force: false,
      prerender: true,
      mediaType: 'screen'
    })
  })

  test('trims sizes, falls back to the default scale, and waits on request', () => {
    expect(
      getRequestOptions({
        ...OPTIONS,
        scale: '',
        margin: ' 10px ',
        width: ' 640px',
        height: '480px ',
        cache: false,
        waitForLoad: true
      })
    ).toMatchObject({
      pdf: { scale: 0.6, margin: '10px', width: '640px', height: '480px' },
      force: true,
      waitForTimeout: 4000
    })
  })

  test.each([
    ['', '', undefined],
    ['2', '', '2-'],
    ['', '3', '1-3'],
    ['2', '5', '2-5'],
    ['5', '2', '2-5'],
    ['0', '', undefined],
    ['0', '4', '1-4'],
    ['2', '-1', '2-']
  ])('turns pages %j to %j into %j', (pageFrom, pageTo, pageRanges) => {
    expect(
      getRequestOptions({ ...OPTIONS, pageFrom, pageTo }).pdf.pageRanges
    ).toBe(pageRanges)
  })
})
