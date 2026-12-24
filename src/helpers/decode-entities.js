const MAX_CODE_POINT = 0x10ffff

const NAMED_ENTITIES = { amp: '&', apos: "'", gt: '>', lt: '<', quot: '"' }

const ENTITY = /&(?:#(\d+)|#[xX]([\da-fA-F]+)|(amp|apos|gt|lt|quot));/g

const entityChar = (code, radix) => {
  const codePoint = parseInt(code, radix)
  return codePoint <= MAX_CODE_POINT ? String.fromCodePoint(codePoint) : ''
}

export const decodeEntities = value =>
  value.replace(ENTITY, (_, decimal, hex, name) => {
    if (name) return NAMED_ENTITIES[name]
    return decimal ? entityChar(decimal, 10) : entityChar(hex, 16)
  })
