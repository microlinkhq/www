export const formatHistoryUrl = url => {
  try {
    const u = new URL(url)
    return u.hostname + (u.pathname !== '/' ? u.pathname : '')
  } catch {
    return url
  }
}

export const formatFileSize = bytes => {
  if (!bytes) return null
  const kb = bytes / 1000
  return kb >= 1000 ? `${(kb / 1000).toFixed(2)} MB` : `${kb.toFixed(0)} KB`
}

export const formatDuration = (ms, { hasMilliseconds = false } = {}) => {
  if (ms == null) return null
  const totalSeconds = ms / 1000
  if (totalSeconds >= 60) {
    const mins = Math.floor(totalSeconds / 60)
    const secs = Math.round(totalSeconds % 60)
    return `${mins}m ${secs}s`
  }
  if (hasMilliseconds && totalSeconds < 1) {
    return `${Math.round(ms)} milliseconds`
  }
  return `${totalSeconds.toFixed(3)} seconds`
}
