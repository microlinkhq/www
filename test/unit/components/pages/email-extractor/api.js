import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { beforeEach, expect, test, vi } from 'vitest'

import { ContactsApi } from '../../../../../src/components/pages/email-extractor/api'
import { contactsQuery } from '../../../../../src/helpers/email-extractor'

vi.mock('components/patterns/Tools/ToolApi', () => ({
  ToolApi: props => {
    globalThis.__shown = props.mqlCode
    return null
  }
}))

const shownFor = request => {
  renderToStaticMarkup(createElement(ContactsApi, { request }))
  return globalThis.__shown
}

beforeEach(() => vi.stubGlobal('__shown', undefined))

test('shows an example call before a page is opened', () => {
  expect(shownFor(null)).toEqual({
    url: 'https://www.eff.org/about/contact',
    ...contactsQuery(['US'])
  })
})

test('shows the call of the page that was opened', () => {
  const pageUrl = 'https://example.com/contact'
  expect(shownFor({ pageUrl, countries: [] })).toEqual({
    url: pageUrl,
    ...contactsQuery()
  })
})
