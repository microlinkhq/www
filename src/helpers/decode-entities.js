const MAX_CODE_POINT = 0x10ffff

const entityChar = (code, radix) => {
  const codePoint = parseInt(code, radix)
  return codePoint <= MAX_CODE_POINT ? String.fromCodePoint(codePoint) : ''
}

export const decodeEntities = value =>
  value
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#(\d+);/g, (_, code) => entityChar(code, 10))
    .replace(/&#x([\da-f]+);/gi, (_, code) => entityChar(code, 16))
    .replace(/&amp;/g, '&')
