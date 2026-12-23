const DEFAULT_THUMB_SIZE = 244

const DEFAULT_THUMB_QUALITY = 0.85

export const createThumbnail = (
  imageUrl,
  size = DEFAULT_THUMB_SIZE,
  quality = DEFAULT_THUMB_QUALITY
) =>
  new Promise(resolve => {
    const img = new window.Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas')
        canvas.width = size
        canvas.height = size
        const ctx = canvas.getContext('2d')
        const cropSize = Math.min(img.width, img.height)
        const sx = (img.width - cropSize) / 2
        ctx.drawImage(img, sx, 0, cropSize, cropSize, 0, 0, size, size)
        resolve(canvas.toDataURL('image/jpeg', quality))
      } catch {
        resolve(null)
      }
    }
    img.onerror = () => resolve(null)
    img.src = imageUrl
  })
