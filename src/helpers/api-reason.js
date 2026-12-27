export const reasonOf = data => {
  const reasons = Object.values(data ?? {}).filter(
    value => typeof value === 'string' && value
  )
  return [...new Set(reasons)].join(' ')
}
