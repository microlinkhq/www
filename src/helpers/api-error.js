import { reasonOf } from './api-reason'
import { ACCOUNT_ERROR_CODE } from './session-request'

export const HTML_TOO_LARGE_CODE = 'EHTMLTOOLARGE'
export const HTML_RENDER_FAILED_CODE = 'EHTMLRENDER'

const ERROR_META = {
  EANIMATEDSCREENSHOT: {
    title: 'Animated screenshot needs more time',
    showRetry: false
  },
  ERATE: { title: 'Rate limit reached', showRetry: false },
  [ACCOUNT_ERROR_CODE]: {
    title: 'Couldn\u2019t reach your account',
    showRetry: true
  },
  ETIMEOUT: { title: 'Request timed out', showRetry: true },
  EFATAL: { title: 'Processing failed', showRetry: true },
  EGOOGLELINK: { title: 'Google link not resolved', showRetry: true },
  [HTML_TOO_LARGE_CODE]: { title: 'HTML too large', showRetry: false },
  [HTML_RENDER_FAILED_CODE]: {
    title: 'HTML could not be rendered',
    showRetry: true
  },
  EPDFTOOLARGE: { title: 'Document too large', showRetry: false },
  EPAGERANGE: { title: 'Page range not found', showRetry: false },
  ESCREENSHOTTOOLARGE: { title: 'Page too tall', showRetry: false },
  EDOWNLOAD: { title: 'URL is a download', showRetry: false },
  EIMAGESIZE: {
    title: 'Capture too large',
    showRetry: false
  },
  EPROXYNEEDED: { title: 'Antibot detected', showRetry: false },
  EFUNCTION: { title: 'Functions need an API key', showRetry: false },
  EEVALUATE: { title: 'Evaluate needs an API key', showRetry: false },
  ETYPE: { title: 'Type functions need an API key', showRetry: false },
  EDEDUPE: { title: 'Dedupe needs an API key', showRetry: false },
  ESCRIPTS: { title: 'Scripts need an API key', showRetry: false },
  EMODULES: { title: 'Modules need an API key', showRetry: false },
  ENETWORK: { title: 'Network needs an API key', showRetry: false },
  EPROMPT: { title: 'Prompt needs a paid plan', showRetry: false },
  EUNREACHABLE: { title: 'URL is unreachable', showRetry: false },
  EURITOOLONG: { title: 'URL too long', showRetry: false },
  EMPTY_MARKDOWN: {
    title: 'This URL couldn\u2019t be analyzed',
    showRetry: true
  }
}

const DEFAULT_META = { title: 'Request failed', showRetry: true }

export const getErrorMeta = code => ERROR_META[code] || DEFAULT_META

export const isRateLimited = code => code === 429 || code === 'ERATE'

export const isQuotaRefusal = error =>
  error?.code !== 'ECONCURRENCY' &&
  (isRateLimited(error?.code) || isRateLimited(error?.statusCode))

export const normalizeApiError = (json, res) => ({
  code: json?.code || (res?.status === 429 ? 'ERATE' : undefined),
  message:
    reasonOf(json?.data) ||
    json?.message ||
    (res ? `Error ${res.status}` : 'Something went wrong.')
})

normalizeApiError.fromMql = (err, fallbackMessage) => ({
  code: isQuotaRefusal(err) ? 'ERATE' : err.code || undefined,
  message:
    reasonOf(err.data) ||
    err.description ||
    err.message ||
    fallbackMessage ||
    'Something went wrong.',
  ...(err.keyed ? { keyed: true } : {})
})

normalizeApiError.fromNetwork = err => ({
  code: err.code,
  message: err.message || 'Something went wrong.'
})

const FORCED_ERROR_MESSAGE = 'Forced by the ?state= query parameter.'

export const toForcedError = state => {
  const code = typeof state === 'string' ? state.trim().toUpperCase() : ''
  return code ? { code, message: FORCED_ERROR_MESSAGE } : null
}

export const upgradeErrorFor = failedResults => {
  const rateLimited = failedResults.filter(result =>
    isRateLimited(result.error?.code)
  )
  if (
    rateLimited.length > 0 &&
    rateLimited.every(result => !result.error?.keyed)
  ) {
    return { code: 'ERATE' }
  }
  if (failedResults.some(result => result.error?.code === 'EPROXYNEEDED')) {
    return { code: 'EPROXYNEEDED' }
  }
  return null
}
