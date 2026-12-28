import { CONSENT_STORAGE_KEY, getStoredConsent } from './gtag'

export const ATTRIBUTION_STORAGE_KEY = 'microlink.attribution'
export const AD_CLICK_STORAGE_KEY = 'microlink.ad-click'
export const ATTRIBUTION_MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000
export const ATTRIBUTION_VALUE_MAX_LENGTH = 200
export const UTM_KEYS = [
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_content',
  'utm_term'
]
export const CLICK_ID_KEYS = ['gclid', 'gbraid', 'wbraid']
export const AD_KEYS = [
  'ad_campaign',
  'ad_term',
  'ad_content',
  'ad_landing',
  'ad_at'
]

const CLICK_ID = /^[A-Za-z0-9_-]{1,300}$/
const PAID_MEDIUM = /^(?:cpc|ppc|paid)$/i
const VALUETRACK_PLACEHOLDER = /\{[^{}]*\}/
const LONE_SURROGATE = /\p{Surrogate}/gu
const VISIT_ID =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/

const matching = pattern => value =>
  typeof value === 'string' && pattern.test(value) ? value : undefined

export const validClickId = matching(CLICK_ID)

export const validVisitId = matching(VISIT_ID)

export const truncate = (value, max = ATTRIBUTION_VALUE_MAX_LENGTH) => {
  if (typeof value !== 'string') return undefined
  return value.trim().slice(0, max).replace(LONE_SURROGATE, '') || undefined
}

export const normalizePath = pathname => {
  if (typeof pathname !== 'string' || !pathname.startsWith('/')) return '/'
  const [path] = pathname.split(/[?#]/)
  const withoutTrailingSlash = path.length > 1 ? path.replace(/\/+$/, '') : path
  return truncate(withoutTrailingSlash) || '/'
}

export const parseUtms = search => {
  const params = new URLSearchParams(search || '')
  return UTM_KEYS.reduce((utms, key) => {
    const value = truncate(params.get(key))
    return value ? { ...utms, [key]: value } : utms
  }, {})
}

export const hasUtms = entry =>
  Boolean(entry) && UTM_KEYS.some(key => Boolean(entry[key]))

export const pickUtms = entry =>
  UTM_KEYS.reduce(
    (utms, key) =>
      entry && entry[key] ? { ...utms, [key]: entry[key] } : utms,
    {}
  )

const getStorage = () => {
  try {
    return typeof window === 'undefined' ? undefined : window.localStorage
  } catch {
    return undefined
  }
}

const isFresh = (timestamp, now) => {
  const startedAt = Date.parse(timestamp)
  return Number.isFinite(startedAt) && now - startedAt <= ATTRIBUTION_MAX_AGE_MS
}

const FIRST_TOUCH = { key: ATTRIBUTION_STORAGE_KEY, startedAt: 'first_seen_at' }
const AD_CLICK = {
  key: AD_CLICK_STORAGE_KEY,
  startedAt: 'ad_at',
  remembersExpiry: true
}
const EXPIRED = 'expired'
const STORAGE_KEYS = [FIRST_TOUCH.key, AD_CLICK.key]

const changeListeners = new Set()

const notifyChange = () => changeListeners.forEach(listener => listener())

export const onAttributionChange = listener => {
  const onStorage = ({ key }) => {
    const canChangeVisit = [null, CONSENT_STORAGE_KEY, ...STORAGE_KEYS]
    if (canChangeVisit.includes(key)) listener()
  }
  const onPageShow = ({ persisted }) => {
    if (persisted) listener()
  }
  changeListeners.add(listener)
  window.addEventListener('storage', onStorage)
  window.addEventListener('pageshow', onPageShow)
  return () => {
    changeListeners.delete(listener)
    window.removeEventListener('storage', onStorage)
    window.removeEventListener('pageshow', onPageShow)
  }
}

const removeKey = (storage, key) => {
  try {
    storage.removeItem(key)
    return true
  } catch {
    return false
  }
}

const removeKeys = (storage, keys) =>
  keys.forEach(key => removeKey(storage, key))

const markExpired = (storage, key) => {
  try {
    storage.setItem(key, EXPIRED)
    return true
  } catch {
    return removeKey(storage, key)
  }
}

const hasExpired = (storage, { key }) => {
  try {
    return storage.getItem(key) === EXPIRED
  } catch {
    return false
  }
}

const readEntry = (storage, { key, startedAt, remembersExpiry }, now) => {
  try {
    const raw = storage.getItem(key)
    if (!raw || raw === EXPIRED) return undefined
    const entry = JSON.parse(raw)
    if (
      !entry ||
      typeof entry !== 'object' ||
      !isFresh(entry[startedAt], now)
    ) {
      const discard = remembersExpiry ? markExpired : removeKey
      if (discard(storage, key)) notifyChange()
      return undefined
    }
    return entry
  } catch {
    return undefined
  }
}

const writeEntry = (storage, { key }, entry) => {
  try {
    storage.setItem(key, JSON.stringify(entry))
    notifyChange()
  } catch {}
  return entry
}

const compact = entry =>
  Object.fromEntries(
    Object.entries(entry).filter(([, value]) => value !== undefined)
  )

export const canStoreAttribution = () => getStoredConsent() !== 'denied'

const OWN_DOMAIN = 'microlink.io'

const isOwnHost = host => host === OWN_DOMAIN || host.endsWith(`.${OWN_DOMAIN}`)

const hostnameOf = referrer => {
  try {
    return new URL(referrer).hostname
  } catch {
    return ''
  }
}

export const referrerHost = referrer => {
  const host = hostnameOf(referrer)
    .toLowerCase()
    .replace(/\.$/, '')
    .replace(/^www\./, '')
  const isStorable =
    host && host.length <= ATTRIBUTION_VALUE_MAX_LENGTH && !isOwnHost(host)
  return isStorable ? host : undefined
}

const currentReferrer = () =>
  typeof document === 'undefined' ? undefined : document.referrer

const createVisitId = () => {
  try {
    return globalThis.crypto.randomUUID()
  } catch {
    return undefined
  }
}

const resolvedValue = value =>
  value && !VALUETRACK_PLACEHOLDER.test(value) ? truncate(value) : undefined

export const parseAdClick = ({ search, pathname }, now = Date.now()) => {
  const params = new URLSearchParams(search || '')
  const clickIds = compact(
    Object.fromEntries(
      CLICK_ID_KEYS.map(key => [key, validClickId(params.get(key))])
    )
  )
  const isAdClick =
    Object.keys(clickIds).length > 0 ||
    PAID_MEDIUM.test((params.get('utm_medium') || '').trim())
  if (!isAdClick) return undefined

  return compact({
    ...clickIds,
    ad_campaign:
      resolvedValue(params.get('gad_campaignid')) ||
      resolvedValue(params.get('utm_campaign')),
    ad_term: resolvedValue(params.get('utm_term')),
    ad_content: resolvedValue(params.get('utm_content')),
    ad_landing: normalizePath(pathname),
    ad_at: new Date(now).toISOString()
  })
}

const REPEATED_VISITS = ['reload', 'back_forward']

const isNewVisit = () => {
  try {
    const [navigation] = globalThis.performance.getEntriesByType('navigation')
    return !REPEATED_VISITS.includes(navigation?.type)
  } catch {
    return true
  }
}

const isSameClick = (stored, click) =>
  CLICK_ID_KEYS.some(key => click[key]) &&
  CLICK_ID_KEYS.every(key => stored[key] === click[key])

const recordAdClick = ({ location, now, storage, replacesAdClick }) => {
  const click = parseAdClick(location, now)
  if (!click) return
  const stored = readEntry(storage, AD_CLICK, now)
  if (stored && (!replacesAdClick || isSameClick(stored, click))) return
  if (!replacesAdClick && hasExpired(storage, AD_CLICK)) return
  writeEntry(storage, AD_CLICK, click)
}

const recordFirstTouch = ({ location, referrer, now, storage }) => {
  const landingUtms = parseUtms(location.search)
  const existing = readEntry(storage, FIRST_TOUCH, now)

  if (existing) {
    const vid = validVisitId(existing.vid) || createVisitId()
    const isMissingUtms = !hasUtms(existing) && hasUtms(landingUtms)
    if (!isMissingUtms && vid === existing.vid) return existing
    return writeEntry(
      storage,
      FIRST_TOUCH,
      compact({ ...existing, ...(isMissingUtms && landingUtms), vid })
    )
  }

  return writeEntry(
    storage,
    FIRST_TOUCH,
    compact({
      vid: createVisitId(),
      landing: normalizePath(location.pathname),
      referrer_host: referrerHost(referrer),
      ...landingUtms,
      first_seen_at: new Date(now).toISOString()
    })
  )
}

const readAllowedEntry = (storage, record, now) => {
  if (!storage) return undefined
  if (canStoreAttribution()) return readEntry(storage, record, now)
  removeKeys(storage, STORAGE_KEYS)
  return undefined
}

export const getAttribution = ({
  now = Date.now(),
  storage = getStorage()
} = {}) => readAllowedEntry(storage, FIRST_TOUCH, now)

export const getAdClick = ({ now = Date.now(), storage = getStorage() } = {}) =>
  readAllowedEntry(storage, AD_CLICK, now)

export const clearAttribution = ({ storage = getStorage() } = {}) => {
  if (storage) removeKeys(storage, STORAGE_KEYS)
  notifyChange()
}

export const recordAttribution = ({
  location = typeof window === 'undefined' ? undefined : window.location,
  referrer = currentReferrer(),
  now = Date.now(),
  storage = getStorage(),
  replacesAdClick = isNewVisit()
} = {}) => {
  if (!storage || !location) return undefined
  if (!canStoreAttribution()) {
    clearAttribution({ storage })
    return undefined
  }

  recordAdClick({ location, now, storage, replacesAdClick })
  return recordFirstTouch({ location, referrer, now, storage })
}
