import prependHttp from 'prepend-http'

const isSameUrl = (input, analyzedUrl) =>
  Boolean(analyzedUrl) && prependHttp(input) === prependHttp(analyzedUrl)

export const resultIconOf = ({ inputUrl, analyzedUrl, logoUrl }) => {
  const input = inputUrl.trim()
  const src = isSameUrl(input, analyzedUrl) ? logoUrl : undefined
  return src ? { src, url: prependHttp(input) } : {}
}
