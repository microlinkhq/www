const OFFSCREEN_STYLE = 'position:fixed;top:-9999px;left:-9999px;opacity:0'

const restoreFocus = previous => {
  if (previous && typeof previous.focus === 'function') previous.focus()
}

const copyWithTextarea = text => {
  try {
    const previous = document.activeElement
    const textarea = document.createElement('textarea')
    textarea.value = text
    textarea.setAttribute('readonly', '')
    textarea.setAttribute('data-copy-fallback', '')
    textarea.style.cssText = OFFSCREEN_STYLE
    document.body.appendChild(textarea)
    textarea.focus()
    textarea.select()
    const copied = document.execCommand('copy')
    document.body.removeChild(textarea)
    restoreFocus(previous)
    return copied
  } catch {
    return false
  }
}

export const copyText = async text => {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    return copyWithTextarea(text)
  }
}

export const whenCopied = async (text, onCopied) => {
  if (await copyText(text)) onCopied()
}
