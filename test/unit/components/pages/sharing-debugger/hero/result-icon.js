import { describe, expect, test } from 'vitest'

import { resultIconOf } from '../../../../../../src/components/pages/sharing-debugger/hero/result-icon'

const LOGO = 'https://stripe.com/logo.png'

describe('resultIconOf', () => {
  test('shows the logo of the analyzed url while the field still holds it', () => {
    expect(
      resultIconOf({
        inputUrl: ' stripe.com ',
        analyzedUrl: 'https://stripe.com',
        logoUrl: LOGO
      })
    ).toEqual({ src: LOGO, url: 'https://stripe.com' })
  })

  test.each([
    ['a different url is typed', 'ogp.me', 'https://stripe.com', LOGO],
    ['the field is empty', '  ', 'https://stripe.com', LOGO],
    ['nothing was analyzed yet', 'stripe.com', '', LOGO],
    ['the result has no logo', 'stripe.com', 'https://stripe.com', undefined],
    ['the analyzed url is unknown', 'stripe.com', undefined, LOGO],
    ['both urls are empty', '', '', LOGO]
  ])(
    'asks the api for no logo when %s',
    (_, inputUrl, analyzedUrl, logoUrl) => {
      expect(resultIconOf({ inputUrl, analyzedUrl, logoUrl })).toEqual({})
    }
  )
})
