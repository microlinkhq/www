export const formatDate = timestamp => {
  return new Date(timestamp).toLocaleString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC'
  })
}

const LASTMOD_FORMATTER = new Intl.DateTimeFormat('en-US', {
  dateStyle: 'medium',
  timeZone: 'UTC'
})

export const formatLastmod = lastmod => {
  if (!lastmod) return null
  const date = new Date(lastmod)
  return Number.isNaN(date.getTime()) ? null : LASTMOD_FORMATTER.format(date)
}
