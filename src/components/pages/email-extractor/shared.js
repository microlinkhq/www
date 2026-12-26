export const TOOL_PATH = '/tools/email-extractor'
export const TOOL_URL = `https://microlink.io${TOOL_PATH}`
export const TOOL_NAME = 'Microlink Email Extractor'

export const PAGE_INPUT = 'page'
export const TEXT_INPUT = 'text'

export const EXAMPLES = [
  { label: 'EFF', url: 'https://www.eff.org/about/contact' },
  { label: 'W3C', url: 'https://www.w3.org/contact/' },
  { label: 'IANA', url: 'https://www.iana.org/contact' }
]

const count = (total, singular, plural) =>
  `${total.toLocaleString('en-US')} ${total === 1 ? singular : plural}`

export const countEmails = total => count(total, 'email', 'emails')

export const countPhones = total =>
  count(total, 'phone number', 'phone numbers')

export const summaryOf = ({ emails, phones }) =>
  `${countEmails(emails.length)} and ${countPhones(phones.length)}`

export const isEmpty = ({ emails, phones }) =>
  emails.length === 0 && phones.length === 0
