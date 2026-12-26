import { extractEmail } from 'extract-email-address'

const ENCODED_BYTES = /(?:%[0-9a-f]{2})+/gi
const ASCII_BYTE = /%[0-7][0-9a-f]/gi
const LONG_UNDECODABLE = /(?:%[89a-f][0-9a-f]){5,}/gi

const KEYCAP = '[\\d#*]\\uFE0F?\\u20E3'
const EMOJI_PART =
  '[\\p{Extended_Pictographic}\\p{Emoji_Modifier}\\p{Regional_Indicator}\\u{E0020}-\\u{E007F}]|\\u200D|\\uFE0F'
const LONG_BLANK = new RegExp(`(?:\\s|${KEYCAP}|${EMOJI_PART}){50,}`, 'gu')
const SHORT_BLANK = '  '
const LONG_WORD = /[\w.%+-]{1000,}/g
const MAX_DOMAIN_LENGTH = 253

const decodeOnce = bytes => decodeURIComponent(bytes).replaceAll('%', '%25')

const decodeBytes = bytes => {
  try {
    return decodeOnce(bytes)
  } catch {
    return bytes.replace(LONG_UNDECODABLE, ' ').replace(ASCII_BYTE, decodeOnce)
  }
}

const startOfWord = word => `${word.slice(0, MAX_DOMAIN_LENGTH)} `

const withoutLongRuns = text =>
  text
    .replace(ENCODED_BYTES, decodeBytes)
    .replace(LONG_BLANK, SHORT_BLANK)
    .replace(LONG_WORD, startOfWord)

export const readEmails = text =>
  extractEmail(withoutLongRuns(text)).map(({ email }) => email)
