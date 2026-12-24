import { stripProtocol } from 'helpers/strip-protocol'
import { hasDomainLikeHostname } from 'helpers/url-input'

export const MAX_HISTORY = 6

const HAS_PROTOCOL = /^https?:\/\//i
const HTTPS_PROTOCOL = /^https:\/\//i
const LONE_SURROGATE = /\p{Surrogate}/gu
const REPLACEMENT_CHARACTER = '\uFFFD'

export const ensureProtocol = value => {
  const trimmed = value.trim()
  if (!trimmed) return trimmed
  if (HAS_PROTOCOL.test(trimmed)) return trimmed
  return `https://${trimmed}`
}

export const toNavigableUrl = value => {
  const url = ensureProtocol(
    value.replace(LONE_SURROGATE, REPLACEMENT_CHARACTER)
  )
  return hasDomainLikeHostname(url) ? url : ''
}

export const reloadTarget = ({ isFocused, fieldValue, currentUrl }) => {
  const draft = isFocused ? toNavigableUrl(fieldValue) : ''
  return draft && draft !== currentUrl ? draft : ''
}

export const stripHttps = url => url.replace(HTTPS_PROTOCOL, '')

export const toAddress = value => ensureProtocol(stripHttps(value.trim()))

const ROOT_SLASH = /^((?:http:\/\/)?[^/]+)\/$/i

export const stripForDisplay = url =>
  stripHttps(url).replace(/\?.*$/, '').replace(ROOT_SLASH, '$1')

export const addToHistory = (history, url) =>
  [url, ...history.filter(entry => entry !== url)].slice(0, MAX_HISTORY)

export const pushToStack = (stack, index, url) =>
  [...stack.slice(0, index + 1), url].slice(-MAX_HISTORY)

const displayAddress = (scheme, address) =>
  HTTPS_PROTOCOL.test(scheme) ? address : `${scheme}${address}`

export const handleProtocolPaste = (event, onValue) => {
  const pastedText = (event.clipboardData?.getData('text') ?? '').trim()
  const [scheme] = pastedText.match(HAS_PROTOCOL) ?? []
  if (!scheme) return

  event.preventDefault()
  const input = event.currentTarget
  const start = input.selectionStart ?? input.value.length
  const end = input.selectionEnd ?? input.value.length
  const beforeCursor = input.value.slice(0, start) + stripProtocol(pastedText)
  const address = stripProtocol(beforeCursor + input.value.slice(end))

  onValue(`${scheme}${address}`)

  setTimeout(() => {
    const cursorPosition = displayAddress(
      scheme,
      stripProtocol(beforeCursor)
    ).length
    input.setSelectionRange(cursorPosition, cursorPosition)
  }, 0)
}
