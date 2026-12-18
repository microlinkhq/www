const TOKENS_PER_CHUNK = 1.15

export const countWords = text => {
  if (!text) return 0
  return text.split(/\s+/).filter(Boolean).length
}

export const estimateTokens = text => {
  if (!text) return 0

  const chunks = text.match(/\b\w+\b|[^\w\s]/g)
  if (!chunks) return 0

  return Math.ceil(chunks.length * TOKENS_PER_CHUNK)
}
