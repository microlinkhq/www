import { formatCompactNumber } from 'helpers/format-number'
import { countWords, estimateTokens } from 'helpers/text-stats'

const PARAGRAPH_SEPARATOR = '\n'

const isBlank = line => line.trim().length === 0

const nonBlank = lines => lines.filter(line => !isBlank(line))

const collapseWhitespace = item => item.replace(/\s+/g, ' ').trim()

export const textParagraphs = text => {
  if (typeof text === 'string') return nonBlank(text.split(PARAGRAPH_SEPARATOR))
  if (Array.isArray(text)) {
    return nonBlank(
      text.filter(item => typeof item === 'string').map(collapseWhitespace)
    )
  }
  return []
}

export const joinParagraphs = paragraphs => paragraphs.join(PARAGRAPH_SEPARATOR)

export const splitParagraphs = content =>
  content ? content.split(PARAGRAPH_SEPARATOR) : []

export const textStats = (paragraphs, noun) => {
  const content = joinParagraphs(paragraphs)
  return {
    noun,
    items: paragraphs.length,
    words: countWords(content),
    tokens: estimateTokens(content)
  }
}

const plural = (count, noun) =>
  `${formatCompactNumber(count)} ${noun}${count === 1 ? '' : 's'}`

export const statsLabel = ({ noun, items, words, tokens }) =>
  [
    plural(words, 'word'),
    `~${plural(tokens, 'token')}`,
    plural(items, noun)
  ].join(' · ')
