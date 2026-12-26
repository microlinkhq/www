import { extractEmail } from 'extract-email-address'
import { findPhoneNumbersInText } from 'libphonenumber-js/max'

const MIN_PHONE_DIGITS = 5
const NO_COUNTRY = [undefined]

const DIGIT = /\p{Nd}/gu
const DIGIT_RUN = /\p{Nd}+/gu
const FULLWIDTH_PLUS = /\uFF0B/g
const STARTS_WITH_PLUS = /^[^\p{Nd}]*\+/u
const LIST_SEPARATOR = /[\n;]|,\s/
const URL_IN_TEXT = /(?:https?:\/\/|www\.)\S+/gi
const URL_WITHOUT_SCHEME = /\.[a-z]{2,}\//i
const WORD = /\S+/g
const EMAIL_CANDIDATE = /[^\s,;|<>()]+/g
const LONG_BLANK = /\s{3,}/g
const SHORT_BLANK = '  '

const withoutUrlsAndEmails = text =>
  text
    .replace(URL_IN_TEXT, '\n')
    .replace(WORD, word => (URL_WITHOUT_SCHEME.test(word) ? '\n' : word))
    .replace(EMAIL_CANDIDATE, word => (word.includes('@') ? '\n' : word))

const canHoldPhone = line =>
  (line.match(DIGIT)?.length ?? 0) >= MIN_PHONE_DIGITS

const searchableText = text =>
  withoutUrlsAndEmails(text.replace(FULLWIDTH_PLUS, '+'))
    .split(LIST_SEPARATOR)
    .filter(canHoldPhone)
    .join('\n')

const isLocalWithoutSeparators = (written, { nationalNumber }) =>
  !STARTS_WITH_PLUS.test(written) &&
  written
    .match(DIGIT_RUN)
    .some(digits => digits.length >= nationalNumber.length)

const withoutMatches = (text, matches) => {
  const pieces = []
  let readUntil = 0
  for (const { startsAt, endsAt } of matches) {
    pieces.push(text.slice(readUntil, startsAt), '\n'.repeat(endsAt - startsAt))
    readUntil = endsAt
  }
  return pieces.join('') + text.slice(readUntil)
}

const readPhones = (value, countries) => {
  const text = searchableText(value)
  const found = []
  let unread = text
  for (const defaultCountry of countries.length > 0 ? countries : NO_COUNTRY) {
    const matches = findPhoneNumbersInText(unread, {
      defaultCountry,
      extended: true
    })
    for (const match of matches) {
      const written = text.slice(match.startsAt, match.endsAt)
      if (!isLocalWithoutSeparators(written, match.number)) found.push(match)
    }
    unread = withoutMatches(unread, matches)
  }
  const inOrder = found.sort((a, b) => a.startsAt - b.startsAt)
  return [...new Set(inOrder.map(({ number }) => number.number))]
}

const readEmails = value => [
  ...new Set(
    extractEmail(value.replace(LONG_BLANK, SHORT_BLANK)).map(
      ({ email }) => email
    )
  )
]

export const readContacts = (text, countries = []) => ({
  emails: readEmails(text),
  phones: readPhones(text, countries)
})
