const GOOGLE_IMAGE_HOST = 'googleusercontent.com'

export const PLACE_THUMBNAIL_PX = 64

const RETINA_SIZE_SUFFIX = `=w${PLACE_THUMBNAIL_PX * 2}-h${
  PLACE_THUMBNAIL_PX * 2
}-k-no`

const isResizableGoogleImage = url => {
  try {
    const { hostname, pathname } = new URL(url)
    const isGoogleHost =
      hostname === GOOGLE_IMAGE_HOST ||
      hostname.endsWith(`.${GOOGLE_IMAGE_HOST}`)
    return isGoogleHost && !pathname.includes('=')
  } catch {
    return false
  }
}

export const placeThumbnail = place => {
  const url = place?.thumbnail?.url
  if (!url) return null
  return isResizableGoogleImage(url) ? `${url}${RETINA_SIZE_SUFFIX}` : url
}
