const headerEntries = headers =>
  typeof headers.entries === 'function'
    ? [...headers.entries()]
    : Object.entries(headers)

export const responseHeaders = headers => {
  if (!headers) return null
  const entries = headerEntries(headers)
  if (entries.length === 0) return null
  return Object.fromEntries(
    entries.map(([key, value]) => [key.toLowerCase(), String(value)])
  )
}

export const headerRows = headers =>
  Object.entries(headers ?? {})
    .map(([k, v]) => ({ k, v }))
    .sort((a, b) => a.k.localeCompare(b.k))
