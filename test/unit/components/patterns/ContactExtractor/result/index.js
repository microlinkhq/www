import React from 'react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import { EMAIL_TOOL } from 'components/pages/email-extractor/shared'
import { PHONE_TOOL } from 'components/pages/phone-number-extractor/shared'
import { trackEvent } from 'helpers/gtag'
import { ContactsResult } from '../../../../../../src/components/patterns/ContactExtractor/result'
import { MAX_ROWS } from '../../../../../../src/components/patterns/Tools/ValueList'
import { mountInFakeDom } from '../../../../../utils/fake-dom'

vi.mock('helpers/gtag', () => ({ trackEvent: vi.fn() }))
vi.mock('helpers/save-blob', () => ({
  saveBlob: (...args) => globalThis.__saveBlob(...args)
}))
vi.mock('components/hook/use-clipboard', () => ({
  useClipboard: () => [() => null, globalThis.__toClipboard]
}))

const PAGE = 'https://www.example.com/contact'
const RESULT = {
  emails: ['a@example.com', 'b@example.com'],
  phones: ['+16172531000'],
  countries: [],
  pageUrl: PAGE
}

let page

const mount = async (result, tool = EMAIL_TOOL) => {
  page = await mountInFakeDom(<ContactsResult tool={tool} result={result} />, {
    window: { location: { search: '' } }
  })
}
const title = () => page.all(node => node.nodeName === 'H2')[0].textContent
const linkTo = text =>
  page.all(node => node.nodeName === 'A' && node.textContent.includes(text))[0]
const hrefOf = text => linkTo(text)?.attributes.href
const press = label => {
  const [button] = page.all(
    node =>
      node.nodeName === 'BUTTON' &&
      (node.attributes['aria-label'] ?? node.textContent) === label
  )
  return page.run(() => page.props(button).onClick({}))
}

beforeEach(() => {
  vi.stubGlobal('__saveBlob', vi.fn())
  vi.stubGlobal('__toClipboard', vi.fn())
})

afterEach(async () => {
  await page.unmount()
  vi.unstubAllGlobals()
  vi.clearAllMocks()
})

describe('contacts result', () => {
  test('lists only what the page is about', async () => {
    await mount(RESULT)
    expect(title()).toBe('2 emails on example.com')
    expect(page.text()).not.toContain('+16172531000')
    await page.unmount()
    await mount(RESULT, PHONE_TOOL)
    expect(title()).toBe('1 phone number on example.com')
    expect(page.text()).not.toContain('a@example.com')
  })

  test('says when the contacts come from a text', async () => {
    await mount(RESULT)
    expect(page.text()).toContain('See the API call')
    await page.unmount()
    await mount({ ...RESULT, pageUrl: undefined })
    expect(title()).toBe('2 emails in your text')
    expect(page.text()).not.toContain('See the API call')
  })

  test('links to what else was found, with its page', async () => {
    const url = encodeURIComponent(PAGE)
    await mount({ ...RESULT, countries: ['ES', 'US'] })
    expect(hrefOf('1 phone number also found')).toBe(
      `/tools/phone-number-extractor?url=${url}&country=ES%2CUS`
    )
    await page.unmount()
    await mount({ ...RESULT, countries: ['ES'] }, PHONE_TOOL)
    expect(hrefOf('2 emails also found')).toBe(
      `/tools/email-extractor?url=${url}`
    )
  })

  test('never puts the text or its contacts in the link', async () => {
    await mount({ ...RESULT, pageUrl: undefined })
    expect(hrefOf('1 phone number also found')).toBe(
      '/tools/phone-number-extractor?input=text'
    )
  })

  test('offers the other kinds of the page, with its link', async () => {
    await mount(RESULT)
    expect(hrefOf('Need links or images too?')).toBe(
      `/scraping?url=${encodeURIComponent(PAGE)}`
    )
    await page.unmount()
    await mount({ ...RESULT, pageUrl: undefined })
    expect(page.text()).not.toContain('Need links')
  })

  test('says nothing about the other kind when there is none', async () => {
    await mount({ ...RESULT, phones: [] })
    expect(page.text()).not.toContain('also found')
  })

  test('marks the contact that was copied', async () => {
    await mount(RESULT)
    const icon = () =>
      page
        .byLabel('Copy a@example.com')
        .childNodes.map(node => node.attributes.class)
        .join()
    expect(icon()).toContain('lucide-copy')
    await press('Copy a@example.com')
    const [[{ onSettled }]] = globalThis.__toClipboard.mock.calls
    await page.run(() => onSettled(true))
    expect(icon()).toContain('lucide-check')
  })

  test('copies one contact or the whole list', async () => {
    await mount(RESULT)
    await press('Copy b@example.com')
    await press('Copy all')
    expect(
      globalThis.__toClipboard.mock.calls.map(([{ copy }]) => copy)
    ).toEqual(['b@example.com', 'a@example.com\nb@example.com'])
  })

  test.each([
    [EMAIL_TOOL, 'example.com-emails.csv', 'email', RESULT.emails],
    [PHONE_TOOL, 'example.com-phone-numbers.csv', 'phone', RESULT.phones]
  ])('downloads its own list as CSV', async (tool, name, column, values) => {
    await mount(RESULT, tool)
    await press('Download CSV')
    const [[blob, savedName]] = globalThis.__saveBlob.mock.calls
    expect(savedName).toBe(name)
    expect(blob.type).toContain('text/csv')
    expect(await blob.text()).toBe([column, ...values, ''].join('\r\n'))
  })

  test('reports actions without the contacts or the page', async () => {
    await mount(RESULT)
    await press('Copy a@example.com')
    await press('Copy all')
    await press('Download CSV')
    const link = linkTo('also found')
    await page.run(() => page.props(link).onClick({ preventDefault () {} }))
    expect(trackEvent.mock.calls).toEqual([
      ['email extractor copy'],
      ['email extractor copy all'],
      ['email extractor download csv'],
      ['email extractor open phones']
    ])
  })

  test('says that local numbers need a country', async () => {
    const nothing = { ...RESULT, phones: [] }
    await mount(nothing, PHONE_TOOL)
    expect(title()).toBe('No phone numbers found')
    expect(page.text()).toMatch(/The page opened.*Choose a phone country/)
    expect(page.text()).toContain('2 emails also found')
    await page.unmount()
    await mount({ ...nothing, countries: ['US'] }, PHONE_TOOL)
    expect(page.text()).not.toMatch(/Choose a phone country/)
    await page.unmount()
    await mount({ ...nothing, pageUrl: undefined }, PHONE_TOOL)
    expect(page.text()).toMatch(/Your text has no number/)
  })

  test('explains a page and a text with no emails', async () => {
    const nothing = { ...RESULT, emails: [] }
    await mount(nothing)
    expect(title()).toBe('No emails found')
    expect(page.text()).toMatch(/The page opened/)
    expect(page.text()).toContain('1 phone number also found')
    await page.unmount()
    await mount({ ...nothing, pageUrl: undefined })
    expect(page.text()).toMatch(/Your text has no email address/)
  })

  test('draws part of a long list and says so', async () => {
    const emails = Array.from({ length: 2500 }, (_, i) => `u${i}@example.com`)
    await mount({ ...RESULT, emails: emails.slice(0, MAX_ROWS) })
    expect(page.text()).not.toContain('Showing the first')
    await page.unmount()
    await mount({ ...RESULT, emails })
    expect(title()).toContain('2,500 emails')
    expect(page.all(node => node.nodeName === 'LI').length).toBe(MAX_ROWS)
    expect(page.text()).toContain(`first ${MAX_ROWS} of 2,500`)
  })
})
