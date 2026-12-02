const PUBLISHED_MIN_LENGTH = 70
const SUFFIX_BELOW_LENGTH = 90
const MAX_LENGTH = 160
const ELLIPSIS = '…'

const FALLBACK_SUFFIX =
  'Reusable AI automation skill guide with install command, usage patterns, and workflow examples.'

const SENTENCE_BOUNDARY_REGEX = /(?<=[.!?])\s+(?=[A-Z])/
const CLAUSE_BOUNDARY_REGEX = /[:;,]\s/
const TRAILING_PUNCTUATION_REGEX = /[.!?]+$/

const fitWholeSentences = sentences => {
  let fitted = ''
  for (const sentence of sentences) {
    const next = fitted ? `${fitted} ${sentence}` : sentence
    if (next.length > MAX_LENGTH) break
    fitted = next
  }
  return fitted
}

const cutAtWord = value => {
  const cut = value.slice(0, MAX_LENGTH - ELLIPSIS.length)
  return `${cut.slice(0, cut.lastIndexOf(' '))}${ELLIPSIS}`
}

const firstClause = sentence => {
  const clause = `${sentence
    .split(CLAUSE_BOUNDARY_REGEX)[0]
    .replace(TRAILING_PUNCTUATION_REGEX, '')}.`
  return clause.length <= MAX_LENGTH ? clause : cutAtWord(clause)
}

const shorten = value => {
  if (value.length <= MAX_LENGTH) return value
  const sentences = value.split(SENTENCE_BOUNDARY_REGEX)
  const wholeSentences = fitWholeSentences(sentences)
  if (wholeSentences.length >= PUBLISHED_MIN_LENGTH) return wholeSentences
  const clause = firstClause(sentences[0])
  return clause.length >= PUBLISHED_MIN_LENGTH ? clause : cutAtWord(value)
}

const withFallbackSuffix = value => {
  const padded = `${value.replace(
    TRAILING_PUNCTUATION_REGEX,
    ''
  )}. ${FALLBACK_SUFFIX}`
  return padded.length <= MAX_LENGTH ? padded : value
}

export const getSkillPageDescription = ({ baseDescription, title }) => {
  const description = shorten(baseDescription || title)
  return description.length >= SUFFIX_BELOW_LENGTH
    ? description
    : withFallbackSuffix(description)
}
