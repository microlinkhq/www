import createClient from 'microlink.io'
import { beforeAll, describe, expect, test } from 'vitest'

import { contactsQuery, toContacts } from '../../../src/helpers/email-extractor'
import { compressHtml, RENDER_URL } from '../../../src/helpers/html-to-image'
import { PAYLOAD_PARAM } from '../../../src/helpers/html-render-page'
import { CONTACT_TEXTS } from '../../utils/fixtures/contact-texts'

const apiKey = process.env.MICROLINK_API_KEY
const TIMEOUT = 60 * 1000

const escapeHtml = text =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

const PAGE_HTML = CONTACT_TEXTS.map(
  ({ text }, index) =>
    `<div id="text-${index}"><pre>${escapeHtml(text)}</pre></div>`
).join('')

const RULES = Object.assign(
  ...CONTACT_TEXTS.map(({ countries }, index) => {
    const { emails, phones } = contactsQuery(countries).data
    const selector = `#text-${index}`
    return {
      [`emails${index}`]: { ...emails, selector },
      [`phones${index}`]: { ...phones, selector }
    }
  })
)

describe.skipIf(!apiKey)('the API reads the same contacts as the page', () => {
  let data

  beforeAll(async () => {
    const payload = await compressHtml(JSON.stringify([PAGE_HTML, {}]))
    const url = `${RENDER_URL}?${PAYLOAD_PARAM}=${payload}`
    const response = await createClient().request(url, {
      apiKey,
      data: RULES,
      force: true,
      meta: false,
      prerender: true
    })
    data = response.data
  }, TIMEOUT)

  test.each(
    CONTACT_TEXTS.map((contactText, index) => ({ ...contactText, index }))
  )('in $name', ({ index, emails, phones }) => {
    expect(
      toContacts({
        emails: data[`emails${index}`],
        phones: data[`phones${index}`]
      })
    ).toEqual({ emails, phones })
  })
})
