import toPlainText from '../../src/components/patterns/Faq/to-plain-text'

const ENTITIES = {
  '&#x27;': "'",
  '&quot;': '"',
  '&lt;': '<',
  '&gt;': '>',
  '&amp;': '&'
}

const INLINE =
  /<!--[\s\S]*?-->|<svg[\s\S]*?<\/svg>|<\/?(a|b|code|em|i|span|strong|wbr)\b[^>]*>/g

export const faqText = ({ text, answer = text }) => toPlainText(answer)

export const collapse = text =>
  text
    .replace(/\u2011/g, '-')
    .replace(/\u2060/g, '')
    .replace(/\s+/g, ' ')
    .trim()

export const textOfMarkup = markup =>
  collapse(
    markup
      .replace(INLINE, '')
      .replace(/<[^>]+>/g, ' ')
      .replace(/&#x27;|&quot;|&lt;|&gt;|&amp;/g, entity => ENTITIES[entity])
  )
