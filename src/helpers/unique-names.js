const toKey = name => name.toLowerCase()

export const uniqueNames = names => {
  const reserved = new Set(names.map(toKey))
  const used = new Set()
  return names.map(name => {
    let unique = name
    for (let n = 2; used.has(toKey(unique)); n++) {
      const candidate = `${name}-${n}`
      if (!reserved.has(toKey(candidate))) unique = candidate
    }
    used.add(toKey(unique))
    return unique
  })
}
