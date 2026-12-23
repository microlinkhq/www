import { describe, expect, test } from 'vitest'

import { BULK_CAPTURE } from '../../../../../../../src/components/pages/screenshot/tool/captures/bulk'

const { getRequestOptions } = BULK_CAPTURE

describe('screenshot batch request options', () => {
  const options = {
    type: 'jpeg',
    fullPage: true,
    adblock: false,
    cache: true,
    customWidth: '393',
    customHeight: '852'
  }

  test('sends the chosen settings', () => {
    expect(getRequestOptions(options)).toEqual({
      meta: false,
      screenshot: { type: 'jpeg', fullPage: true },
      viewport: { width: 393, height: 852 },
      adblock: false,
      force: false
    })
  })

  test('uses the desktop viewport when a size is empty', () => {
    expect(
      getRequestOptions({ ...options, customWidth: '', customHeight: '' })
        .viewport
    ).toEqual({ width: 1920, height: 1080 })
  })
})
