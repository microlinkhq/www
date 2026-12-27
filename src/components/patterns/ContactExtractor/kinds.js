export const PAGE_INPUT = 'page'
export const TEXT_INPUT = 'text'

export const EMAILS = {
  key: 'emails',
  one: 'email',
  many: 'emails',
  csvColumn: 'email',
  path: '/tools/email-extractor',
  hasCountries: false
}

export const PHONES = {
  key: 'phones',
  one: 'phone number',
  many: 'phone numbers',
  csvColumn: 'phone',
  path: '/tools/phone-number-extractor',
  hasCountries: true
}

export const otherKind = kind => (kind === EMAILS ? PHONES : EMAILS)

export const countOf = (kind, result) => {
  const total = result[kind.key].length
  return `${total.toLocaleString('en-US')} ${
    total === 1 ? kind.one : kind.many
  }`
}

export const resultHref = (kind, { pageUrl, countries }) => {
  const query = new URLSearchParams(
    pageUrl ? { url: pageUrl } : { input: TEXT_INPUT }
  )
  if (kind.hasCountries && countries.length > 0) {
    query.set('country', countries.join(','))
  }
  return `${kind.path}?${query}`
}
