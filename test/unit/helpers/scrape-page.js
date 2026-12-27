import { afterEach, expect, test, vi } from 'vitest'

import { contactsQuery } from '../../../src/helpers/contacts'
import microlink from '../../../src/helpers/microlink'
import {
  KINDS,
  kindsOf,
  scrapePage,
  scrapeQuery,
  toScrapedPage
} from '../../../src/helpers/scrape-page'

vi.mock('../../../src/helpers/microlink', () => ({
  default: { request: vi.fn() }
}))

afterEach(() => vi.clearAllMocks())

test('one request asks for the five kinds', async () => {
  microlink.request.mockResolvedValue({
    data: { emails: 'a@example.com', links: ['https://a.com'], title: 'Hi' }
  })
  const result = await scrapePage('https://example.com', ['ES'])
  expect(result).toEqual({
    emails: ['a@example.com'],
    phones: [],
    links: ['https://a.com'],
    images: [],
    metadata: [{ field: 'title', value: 'Hi' }],
    countries: ['ES'],
    pageUrl: 'https://example.com'
  })
  expect(microlink.request.mock.calls).toEqual([
    ['https://example.com', scrapeQuery(KINDS, ['ES'])]
  ])
})

test('the call has only the rules of the chosen kinds', () => {
  const { data, ...options } = scrapeQuery(KINDS, ['ES'])
  expect(Object.keys(data)).toEqual(['emails', 'phones', 'links', 'images'])
  expect(data).toMatchObject(contactsQuery(['ES']).data)
  expect(options).toEqual({})
  expect(scrapeQuery(['links', 'emails'])).toEqual({
    data: { emails: data.emails, links: data.links },
    meta: false
  })
  expect(scrapeQuery(['metadata'])).toEqual({})
  expect(scrapeQuery(['metadata', 'links'])).toEqual({
    data: { links: data.links }
  })
})

test('reads the kinds of an address in their own order', () => {
  expect(kindsOf('metadata,links,nope,links')).toEqual(['links', 'metadata'])
  expect(kindsOf('')).toEqual([])
})

test('reads every metadata field, in one order', () => {
  const file = name => ({ url: `https://a.com/${name}.png`, type: 'png' })
  const texts = ['title', 'description', 'author', 'publisher', 'date', 'lang']
  const data = {
    logo: file('logo'),
    image: file('image'),
    url: 'https://a.com',
    ...Object.fromEntries(texts.map(field => [field, `the ${field}`]))
  }
  expect(toScrapedPage(data).metadata).toEqual([
    ...texts.map(field => ({ field, value: `the ${field}` })),
    { field: 'url', value: 'https://a.com' },
    { field: 'image', value: 'https://a.com/image.png' },
    { field: 'logo', value: 'https://a.com/logo.png' }
  ])
})

test('repeated and missing values are left out', () => {
  const image = { url: 'https://a.com/a.png', type: 'png' }
  expect(
    toScrapedPage({
      links: ['https://a.com', 'https://a.com'],
      images: [image, image, null, { url: null }],
      author: null,
      logo: { url: 'https://a.com/logo.svg' }
    })
  ).toMatchObject({
    links: ['https://a.com'],
    images: [image],
    metadata: [{ field: 'logo', value: 'https://a.com/logo.svg' }]
  })
})
