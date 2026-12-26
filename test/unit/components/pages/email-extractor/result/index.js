import React from 'react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import { trackEvent } from 'helpers/gtag'
import { ContactsResult } from '../../../../../../src/components/pages/email-extractor/result'
import { MAX_ROWS } from '../../../../../../src/components/pages/email-extractor/result/contact-list'
import { mountInFakeDom } from '../../../../../utils/fake-dom'

vi.mock('helpers/gtag', () => ({ trackEvent: vi.fn() }))
vi.mock('helpers/save-blob', () => ({
  saveBlob: (...args) => globalThis.__saveBlob(...args)
}))
vi.mock('components/hook/use-clipboard', () => ({
  useClipboard: () => [() => null, globalThis.__toClipboard]
}))

const RESULT = {
  emails: ['a@example.com', 'b@example.com'],
  phones: ['+16172531000'],
  countries: [],
  pageUrl: 'https://www.example.com/contact'
}

let page

const mount = async result => {
  page = await mountInFakeDom(<ContactsResult result={result} />, {
    window: { location: { search: '' } }
  })
}
const text = () => page.all(node => node.nodeName === 'H2')[0].textContent
const allText = () =>
  page
    .all(node => ['P', 'H2', 'H3'].includes(node.nodeName))
    .map(node => node.textContent)
    .join(' ')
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
  test('says what it found and where', async () => {
    await mount(RESULT)
    expect(text()).toBe('2 emails and 1 phone number on example.com')
  })

  test('says when the contacts come from a text', async () => {
    await mount(RESULT)
    expect(page.text()).toContain('See the API call')
    await page.unmount()
    await mount({ ...RESULT, pageUrl: undefined })
    expect(text()).toBe('2 emails and 1 phone number in your text')
    expect(page.text()).not.toContain('See the API call')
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

  test('copies one contact or a whole list', async () => {
    await mount(RESULT)
    await press('Copy b@example.com')
    await press('Copy all emails')
    await press('Copy all phone numbers')
    expect(
      globalThis.__toClipboard.mock.calls.map(([{ copy }]) => copy)
    ).toEqual(['b@example.com', 'a@example.com\nb@example.com', '+16172531000'])
  })

  test('downloads both lists as CSV', async () => {
    await mount(RESULT)
    await press('Download CSV')
    const [[blob, name]] = globalThis.__saveBlob.mock.calls
    expect(name).toBe('example.com-contacts.csv')
    expect(blob.type).toContain('text/csv')
    expect((await blob.text()).split('\r\n')).toHaveLength(5)
  })

  test('reports actions without the contacts or the page', async () => {
    await mount(RESULT)
    await press('Copy a@example.com')
    await press('Copy all emails')
    await press('Download CSV')
    expect(trackEvent.mock.calls).toEqual([
      ['email extractor copy'],
      ['email extractor copy all'],
      ['email extractor download csv']
    ])
  })

  test('says that local numbers need a country', async () => {
    await mount({ ...RESULT, phones: [] })
    expect(allText()).toMatch(/Choose a phone country/)
    expect(page.byLabel('Copy all emails')).toBeDefined()
    expect(page.byLabel('Copy all phone numbers')).toBeUndefined()
  })

  test('does not ask for a country that is already chosen', async () => {
    await mount({ ...RESULT, phones: [], countries: ['US'] })
    expect(allText()).not.toMatch(/Choose a phone country/)
  })

  test('explains an empty page and an empty text', async () => {
    const empty = { ...RESULT, emails: [], phones: [] }
    await mount(empty)
    expect(allText()).toMatch(/The page opened.*Choose a phone country/)
    await page.unmount()
    await mount({ ...empty, pageUrl: undefined })
    expect(allText()).toMatch(/Your text has no email address/)
  })

  test('draws part of a long list and says so', async () => {
    const emails = Array.from({ length: 2500 }, (_, i) => `u${i}@example.com`)
    await mount({ ...RESULT, emails: emails.slice(0, MAX_ROWS) })
    expect(allText()).not.toContain('Showing the first')
    await page.unmount()
    await mount({ ...RESULT, emails })
    expect(text()).toContain('2,500 emails')
    expect(page.all(node => node.nodeName === 'LI').length).toBe(
      MAX_ROWS + RESULT.phones.length
    )
    expect(allText()).toContain(`first ${MAX_ROWS} of 2,500`)
  })
})
