import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { beforeEach, expect, test, vi } from 'vitest'

import { EmailsApi } from '../../../../../src/components/pages/email-extractor/api'
import { PhonesApi } from '../../../../../src/components/pages/phone-number-extractor/api'
import { emailsQuery, phonesQuery } from '../../../../../src/helpers/contacts'

vi.mock('components/patterns/Tools/ToolApi', () => ({
  ToolApi: props => {
    globalThis.__shown = props.mqlCode
    return null
  }
}))

const shownFor = (Api, request) => {
  renderToStaticMarkup(createElement(Api, { request }))
  return globalThis.__shown
}

beforeEach(() => vi.stubGlobal('__shown', undefined))

test('shows an example call before a page is opened', () => {
  const url = 'https://www.eff.org/about/contact'
  expect(shownFor(EmailsApi, null)).toEqual({ url, ...emailsQuery() })
  expect(shownFor(PhonesApi, null)).toEqual({ url, ...phonesQuery(['US']) })
})

test('shows the call of the page that was opened', () => {
  const url = 'https://example.com/contact'
  const request = { pageUrl: url, countries: ['ES'] }
  expect(shownFor(EmailsApi, request)).toEqual({ url, ...emailsQuery() })
  expect(shownFor(PhonesApi, request)).toEqual({ url, ...phonesQuery(['ES']) })
})
