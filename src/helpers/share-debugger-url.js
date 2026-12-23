import { normalizeUrl } from './url-input'

const SHARING_DEBUGGER_BASE_URL = 'https://microlink.io/tools/sharing-debugger'

export const buildSharingDebuggerUrl = value => {
  const normalizedValue = normalizeUrl(value)

  if (!normalizedValue) return ''

  return `${SHARING_DEBUGGER_BASE_URL}?url=${encodeURIComponent(
    normalizedValue
  )}`
}

export const buildSharingDebuggerDisplayUrl = value => {
  const normalizedValue = normalizeUrl(value)

  if (!normalizedValue) return ''

  return `${SHARING_DEBUGGER_BASE_URL}?url=${normalizedValue}`
}

export { SHARING_DEBUGGER_BASE_URL }
