import { extractEmail } from 'extract-email-address'

const ENCODED_BYTES = /(?:%[0-9a-f]{2})+/gi
const MAX_UNDECODABLE_LENGTH = 12

const KEYCAP = '[\\d#*]\\uFE0F?\\u20E3'
const EMOJI_PART =
  '[\\p{Extended_Pictographic}\\p{Emoji_Modifier}\\p{Regional_Indicator}\\u{E0020}-\\u{E007F}]|\\u200D|\\uFE0F'
const LONG_BLANK = new RegExp(`(?:\\s|${KEYCAP}|${EMOJI_PART}){50,}`, 'gu')
const SHORT_BLANK = '  '
const LONG_WORD = /[\w.%+-]{1000,}/g

const decodeBytes = bytes => {
  try {
    return decodeURIComponent(bytes).replaceAll('%', '%25')
  } catch {
    return bytes.length > MAX_UNDECODABLE_LENGTH ? ' ' : bytes
  }
}

const withoutLongRuns = text =>
  text
    .replace(ENCODED_BYTES, decodeBytes)
    .replace(LONG_BLANK, SHORT_BLANK)
    .replace(LONG_WORD, ' ')

export const readEmails = text =>
  extractEmail(withoutLongRuns(text)).map(({ email }) => email)
