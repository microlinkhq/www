const OFFSCREEN_STYLE = 'position:fixed;top:-9999px;left:-9999px;opacity:0'

const copyWithTextarea = text => {
  try {
    const textarea = document.createElement('textarea')
    textarea.value = text
    textarea.setAttribute('readonly', '')
    textarea.style.cssText = OFFSCREEN_STYLE
    document.body.appendChild(textarea)
    textarea.focus()
    textarea.select()
    const copied = document.execCommand('copy')
    document.body.removeChild(textarea)
    return copied
  } catch {
    return false
  }
}

export const copyText = async text => {
  if (typeof navigator !== 'undefined' && navigator.clipboard) {
    try {
      await navigator.clipboard.writeText(text)
      return true
    } catch {}
  }
  return copyWithTextarea(text)
}
