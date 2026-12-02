const PUBLISHED_MIN_LENGTH = 70
const SUFFIX_BELOW_LENGTH = 90
const MAX_LENGTH = 160
const ELLIPSIS = '…'

const FALLBACK_SUFFIX =
  'Reusable AI automation skill guide with install command, usage patterns, and workflow examples.'

const SENTENCE_BOUNDARY_REGEX = /(?<=[.!?])\s+(?=[A-Z])/
const CLAUSE_BOUNDARY_REGEX = /[:;,]\s/
const TRAILING_PUNCTUATION_REGEX = /[.!?]+$/
const TRAILING_SEPARATOR_REGEX = /[\s,;:]+$/

const CLOSING_OF = {
  '(': ')',
  '[': ']',
  '{': '}',
  '“': '”',
  '«': '»',
  '"': '"'
}

const fitWholeSentences = sentences => {
  let fitted = ''
  for (const sentence of sentences) {
    const next = fitted ? `${fitted} ${sentence}` : sentence
    if (next.length > MAX_LENGTH) break
    fitted = next
  }
  return fitted
}

const atClauseBoundary = (value, index) =>
  CLAUSE_BOUNDARY_REGEX.test(value.slice(index, index + 2))

const walkDelimiters = (value, onTopLevel) => {
  const open = []
  for (let index = 0; index < value.length; index++) {
    const char = value[index]
    const innermost = open.at(-1)
    if (innermost && char === CLOSING_OF[innermost.char]) open.pop()
    else if (char in CLOSING_OF) open.push({ char, index })
    else if (open.length === 0 && onTopLevel?.(index)) return { open, index }
  }
  return { open, index: value.length }
}

const firstUnclosedOpening = value => {
  const { open } = walkDelimiters(value)
  return open.length > 0 ? open[0].index : value.length
}

const withoutUnclosed = value =>
  value
    .slice(0, firstUnclosedOpening(value))
    .replace(TRAILING_SEPARATOR_REGEX, '')

const balancedSentence = value => {
  if (!value) return ''
  const closed = withoutUnclosed(value)
  if (!closed) return ''
  if (
    closed.length === value.length ||
    TRAILING_PUNCTUATION_REGEX.test(closed) ||
    closed.endsWith(ELLIPSIS)
  ) {
    return closed
  }
  return `${closed}.`
}

const cutAtWord = value => {
  const cut = value.slice(0, MAX_LENGTH - ELLIPSIS.length)
  const atWord = cut.slice(0, cut.lastIndexOf(' '))
  const balanced = withoutUnclosed(atWord)
  return TRAILING_PUNCTUATION_REGEX.test(balanced)
    ? balanced
    : `${balanced}${ELLIPSIS}`
}

const firstClause = sentence => {
  const end = walkDelimiters(sentence, index =>
    atClauseBoundary(sentence, index)
  ).index
  const raw = sentence.slice(0, end).replace(TRAILING_PUNCTUATION_REGEX, '')
  if (!raw) return ''
  const clause = `${raw}.`
  return clause.length <= MAX_LENGTH ? clause : cutAtWord(clause)
}

const shorten = value => {
  if (value.length <= MAX_LENGTH) return value
  const sentences = value.split(SENTENCE_BOUNDARY_REGEX)
  const candidates = [
    fitWholeSentences(sentences),
    firstClause(sentences[0]),
    cutAtWord(value)
  ].map(balancedSentence)
  return (
    candidates.find(candidate => candidate.length >= PUBLISHED_MIN_LENGTH) ||
    candidates.find(Boolean) ||
    ''
  )
}

const withFallbackSuffix = value => {
  const padded = `${value.replace(
    TRAILING_PUNCTUATION_REGEX,
    ''
  )}. ${FALLBACK_SUFFIX}`
  return padded.length <= MAX_LENGTH ? padded : value
}

export const getSkillPageDescription = ({
  summary,
  baseDescription,
  title
}) => {
  if (summary) return summary
  const description = shorten(baseDescription || title)
  return description.length >= SUFFIX_BELOW_LENGTH
    ? description
    : withFallbackSuffix(description)
}
