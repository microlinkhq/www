import { stripProtocol } from 'helpers/strip-protocol'
import { hasDomainLikeHostname } from 'helpers/url-input'

export const MAX_HISTORY = 6

const HAS_PROTOCOL = /^https?:\/\//i

export const ensureProtocol = value => {
  const trimmed = value.trim()
  if (!trimmed) return trimmed
  if (HAS_PROTOCOL.test(trimmed)) return trimmed
  return `https://${trimmed}`
}

export const toNavigableUrl = value => {
  const url = ensureProtocol(value)
  return hasDomainLikeHostname(url) ? url : ''
}

export const stripForDisplay = url => stripProtocol(url).replace(/\?.*$/, '')

export const addToHistory = (history, url) =>
  [url, ...history.filter(entry => entry !== url)].slice(0, MAX_HISTORY)

export const pushToStack = (stack, index, url) =>
  [...stack.slice(0, index + 1), url].slice(-MAX_HISTORY)

export const handleProtocolPaste = (event, onValue) => {
  const pastedText = (event.clipboardData?.getData('text') ?? '').trim()
  const strippedText = stripProtocol(pastedText)
  if (strippedText === pastedText) return

  event.preventDefault()
  const input = event.currentTarget
  const start = input.selectionStart ?? input.value.length
  const end = input.selectionEnd ?? input.value.length
  const nextValue =
    input.value.slice(0, start) + strippedText + input.value.slice(end)

  onValue(ensureProtocol(stripProtocol(nextValue)))

  setTimeout(() => {
    const cursorPosition = start + strippedText.length
    input.setSelectionRange(cursorPosition, cursorPosition)
  }, 0)
}
