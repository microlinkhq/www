export const REVOKE_DELAY_MS = 40 * 1000

export const saveBlob = (blob, filename) => {
  const href = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = href
  anchor.download = filename
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  setTimeout(() => URL.revokeObjectURL(href), REVOKE_DELAY_MS)
}
