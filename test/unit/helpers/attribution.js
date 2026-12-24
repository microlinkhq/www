import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import {
  ATTRIBUTION_MAX_AGE_MS,
  ATTRIBUTION_STORAGE_KEY,
  ATTRIBUTION_VALUE_MAX_LENGTH,
  clearAttribution,
  getAttribution,
  normalizePath,
  onAttributionChange,
  parseUtms,
  recordAttribution,
  referrerHost
} from '../../../src/helpers/attribution.js'

const NOW = Date.parse('2026-10-07T10:00:00.000Z')

const createStorage = (initial = {}) => {
  const data = { ...initial }
  return {
    data,
    getItem: key => (key in data ? data[key] : null),
    setItem: (key, value) => {
      data[key] = String(value)
    },
    removeItem: key => {
      delete data[key]
    }
  }
}

const throwingStorage = () => ({
  getItem: () => {
    throw new Error('SecurityError')
  },
  setItem: () => {
    throw new Error('QuotaExceededError')
  },
  removeItem: () => {
    throw new Error('SecurityError')
  }
})

const location = (pathname, search = '') => ({
  pathname,
  search,
  hostname: 'microlink.io'
})

const stored = storage => JSON.parse(storage.data[ATTRIBUTION_STORAGE_KEY])

describe('attribution', () => {
  beforeEach(() => {
    vi.stubGlobal('window', { localStorage: createStorage() })
  })

  afterEach(() => vi.unstubAllGlobals())

  describe('normalizePath', () => {
    it('keeps the path only, without host, query or trailing slash', () => {
      expect(normalizePath('/screenshot/')).toBe('/screenshot')
      expect(normalizePath('/screenshot?utm_source=x#hero')).toBe('/screenshot')
      expect(normalizePath('/')).toBe('/')
      expect(normalizePath(undefined)).toBe('/')
      expect(normalizePath('https://evil.test/x')).toBe('/')
    })

    it('caps the value at 200 characters', () => {
      expect(normalizePath(`/${'a'.repeat(400)}`)).toHaveLength(200)
    })
  })

  describe('parseUtms', () => {
    it('reads only the five utm params and trims them', () => {
      expect(
        parseUtms('?utm_source= google &utm_medium=cpc&utm_foo=bar&gclid=1')
      ).toEqual({ utm_source: 'google', utm_medium: 'cpc' })
    })

    it('drops empty values and caps long ones', () => {
      const utms = parseUtms(`?utm_source=&utm_campaign=${'c'.repeat(300)}`)
      expect(utms.utm_source).toBeUndefined()
      expect(utms.utm_campaign).toHaveLength(200)
    })
  })

  describe('recordAttribution', () => {
    it('stores the first touch with landing, utms and timestamp', () => {
      const storage = createStorage()
      recordAttribution({
        location: location('/screenshot/', '?utm_source=google&utm_medium=cpc'),
        now: NOW,
        storage
      })
      expect(stored(storage)).toEqual({
        landing: '/screenshot',
        utm_source: 'google',
        utm_medium: 'cpc',
        first_seen_at: '2026-10-07T10:00:00.000Z'
      })
    })

    it('stores only the referring domain, never the full referrer url', () => {
      const storage = createStorage()
      vi.stubGlobal('document', {
        referrer: 'https://news.ycombinator.com/item?id=42&user=jane'
      })
      recordAttribution({ location: location('/pdf'), now: NOW, storage })
      vi.unstubAllGlobals()
      expect(stored(storage)).toEqual({
        landing: '/pdf',
        referrer_host: 'news.ycombinator.com',
        first_seen_at: '2026-10-07T10:00:00.000Z'
      })
      expect(storage.data[ATTRIBUTION_STORAGE_KEY]).not.toContain('item')
      expect(storage.data[ATTRIBUTION_STORAGE_KEY]).not.toContain('jane')
    })

    it('keeps the first referring domain on later visits', () => {
      const storage = createStorage()
      recordAttribution({
        location: location('/'),
        referrer: 'https://chatgpt.com/',
        now: NOW,
        storage
      })
      recordAttribution({
        location: location('/pricing'),
        referrer: 'https://www.google.com/',
        now: NOW + 1000,
        storage
      })
      expect(stored(storage).referrer_host).toBe('chatgpt.com')
    })

    it('still reads a legacy entry that has a referrer field', () => {
      const legacy = {
        landing: '/pdf',
        referrer: 'https://www.google.com/',
        first_seen_at: new Date(NOW).toISOString()
      }
      const storage = createStorage({
        [ATTRIBUTION_STORAGE_KEY]: JSON.stringify(legacy)
      })
      expect(getAttribution({ now: NOW, storage })).toMatchObject({
        landing: '/pdf'
      })
      recordAttribution({
        location: location('/screenshot'),
        now: NOW,
        storage
      })
      expect(stored(storage).landing).toBe('/pdf')
    })

    it('keeps the first touch on later visits', () => {
      const storage = createStorage()
      recordAttribution({
        location: location('/screenshot', '?utm_source=google'),
        now: NOW,
        storage
      })
      recordAttribution({
        location: location('/pdf', '?utm_source=twitter'),
        now: NOW + 1000,
        storage
      })
      expect(stored(storage)).toMatchObject({
        landing: '/screenshot',
        utm_source: 'google'
      })
    })

    it('adds utms to a utm-less entry without touching the landing', () => {
      const storage = createStorage()
      recordAttribution({
        location: location('/screenshot'),
        now: NOW,
        storage
      })
      recordAttribution({
        location: location('/pdf', '?utm_source=newsletter&utm_campaign=oct'),
        now: NOW + 1000,
        storage
      })
      expect(stored(storage)).toMatchObject({
        landing: '/screenshot',
        utm_source: 'newsletter',
        utm_campaign: 'oct',
        first_seen_at: '2026-10-07T10:00:00.000Z'
      })
    })

    it('never overwrites existing utms', () => {
      const storage = createStorage()
      recordAttribution({
        location: location('/screenshot', '?utm_source=google'),
        now: NOW,
        storage
      })
      recordAttribution({
        location: location('/pdf', '?utm_source=bing&utm_medium=cpc'),
        now: NOW + 1000,
        storage
      })
      expect(stored(storage)).toMatchObject({ utm_source: 'google' })
      expect(stored(storage)).not.toHaveProperty('utm_medium')
    })

    it('starts over after 30 days', () => {
      const storage = createStorage()
      recordAttribution({
        location: location('/screenshot'),
        now: NOW,
        storage
      })
      recordAttribution({
        location: location('/pdf'),
        now: NOW + ATTRIBUTION_MAX_AGE_MS + 1,
        storage
      })
      expect(stored(storage).landing).toBe('/pdf')
    })

    it('does not write when consent was denied', () => {
      vi.stubGlobal('window', {
        localStorage: createStorage({ 'microlink-cookie-consent': 'denied' })
      })
      const storage = createStorage()
      expect(
        recordAttribution({
          location: location('/screenshot'),
          now: NOW,
          storage
        })
      ).toBeUndefined()
      expect(storage.data).toEqual({})
    })

    it('survives storage that throws', () => {
      expect(() =>
        recordAttribution({
          location: location('/screenshot'),
          now: NOW,
          storage: throwingStorage()
        })
      ).not.toThrow()
    })

    it('returns undefined without a window', () => {
      vi.stubGlobal('window', undefined)
      expect(recordAttribution()).toBeUndefined()
    })
  })

  describe('referrerHost', () => {
    it.each([
      ['https://chatgpt.com/c/123?q=secret', 'chatgpt.com'],
      ['https://www.google.com/search?q=screenshot+api', 'google.com'],
      ['https://WWW.Perplexity.AI/search/abc', 'perplexity.ai'],
      ['android-app://com.google.android.gm/', 'com.google.android.gm'],
      ['android-app://COM.Google.Android.GM/', 'com.google.android.gm'],
      ['https://google.com./search', 'google.com'],
      ['https://www.bing.com./', 'bing.com']
    ])('%s is %s', (referrer, host) => {
      expect(referrerHost(referrer)).toBe(host)
    })

    it.each([
      ['https://microlink.io/pricing'],
      ['https://www.microlink.io/'],
      ['https://dashboard.microlink.io/'],
      ['https://microlink.io./pricing'],
      ['https://www.microlink.io./'],
      [''],
      [undefined],
      ['not a url'],
      ['about:blank']
    ])('%s has no referring domain', referrer => {
      expect(referrerHost(referrer)).toBeUndefined()
    })

    it('does not treat a lookalike domain as microlink.io', () => {
      expect(referrerHost('https://notmicrolink.io/')).toBe('notmicrolink.io')
    })

    it('drops a domain too long to store whole instead of cutting it', () => {
      const domainOfLength = length =>
        `${'a'.repeat(63)}.${'b'.repeat(63)}.${'c'.repeat(63)}.${'d'.repeat(
          length - 195
        )}.io`
      const longest = domainOfLength(ATTRIBUTION_VALUE_MAX_LENGTH)
      expect(longest).toHaveLength(ATTRIBUTION_VALUE_MAX_LENGTH)
      expect(referrerHost(`https://${longest}/`)).toBe(longest)
      expect(
        referrerHost(
          `https://${domainOfLength(ATTRIBUTION_VALUE_MAX_LENGTH + 1)}/`
        )
      ).toBeUndefined()
    })
  })

  describe('getAttribution', () => {
    it('returns the stored entry while it is fresh', () => {
      const storage = createStorage()
      recordAttribution({ location: location('/markdown'), now: NOW, storage })
      expect(getAttribution({ now: NOW + 1000, storage })).toMatchObject({
        landing: '/markdown'
      })
    })

    it('expires and removes entries older than 30 days', () => {
      const storage = createStorage()
      recordAttribution({ location: location('/markdown'), now: NOW, storage })
      expect(
        getAttribution({ now: NOW + ATTRIBUTION_MAX_AGE_MS + 1, storage })
      ).toBeUndefined()
      expect(storage.data).toEqual({})
    })

    it('ignores corrupted entries', () => {
      const storage = createStorage({ [ATTRIBUTION_STORAGE_KEY]: '{not json' })
      expect(getAttribution({ now: NOW, storage })).toBeUndefined()
    })

    it('returns undefined when storage throws or is missing', () => {
      expect(
        getAttribution({ now: NOW, storage: throwingStorage() })
      ).toBeUndefined()
      vi.stubGlobal('window', undefined)
      expect(getAttribution()).toBeUndefined()
    })
  })

  describe('clearAttribution', () => {
    it('removes the entry and tolerates storage errors', () => {
      const storage = createStorage()
      recordAttribution({ location: location('/markdown'), now: NOW, storage })
      clearAttribution({ storage })
      expect(storage.data).toEqual({})
      expect(() =>
        clearAttribution({ storage: throwingStorage() })
      ).not.toThrow()
    })
  })

  describe('onAttributionChange', () => {
    const subscribe = () => {
      const handlers = new Map()
      vi.stubGlobal('window', {
        localStorage: createStorage(),
        addEventListener: (type, handler) => handlers.set(type, handler),
        removeEventListener: (type, handler) => {
          if (handlers.get(type) === handler) handlers.delete(type)
        }
      })
      const listener = vi.fn()
      const unsubscribe = onAttributionChange(listener)
      const emit = (type, event) => handlers.get(type)?.(event)
      const fromAnotherTab = key => emit('storage', { key })
      const pageShow = persisted => emit('pageshow', { persisted })
      return { listener, unsubscribe, fromAnotherTab, pageShow, handlers }
    }

    const visit = (storage, now = NOW) =>
      recordAttribution({ location: location('/markdown'), now, storage })

    it('fires when the entry is written, expires or is cleared', () => {
      const { listener, unsubscribe } = subscribe()
      const storage = createStorage()

      visit(storage)
      expect(listener).toHaveBeenCalledTimes(1)

      getAttribution({ now: NOW + ATTRIBUTION_MAX_AGE_MS + 1, storage })
      expect(listener).toHaveBeenCalledTimes(2)

      clearAttribution({ storage })
      expect(listener).toHaveBeenCalledTimes(3)
      unsubscribe()
    })

    it('stays quiet when storage refuses the change', () => {
      const { listener, unsubscribe } = subscribe()

      visit(throwingStorage())
      visit({ ...throwingStorage(), getItem: () => null })
      clearAttribution({ storage: throwingStorage() })

      expect(listener).not.toHaveBeenCalled()
      unsubscribe()
    })

    it('fires for another tab only when the entry can have changed', () => {
      const { listener, unsubscribe, fromAnotherTab } = subscribe()

      fromAnotherTab('microlink-cookie-consent')
      expect(listener).not.toHaveBeenCalled()

      fromAnotherTab(ATTRIBUTION_STORAGE_KEY)
      fromAnotherTab(null)
      expect(listener).toHaveBeenCalledTimes(2)
      unsubscribe()
    })

    it('fires when the page comes back from the back/forward cache', () => {
      const { listener, unsubscribe, pageShow } = subscribe()

      pageShow(false)
      expect(listener).not.toHaveBeenCalled()

      pageShow(true)
      expect(listener).toHaveBeenCalledTimes(1)
      unsubscribe()
    })

    it('stops firing once unsubscribed', () => {
      const { listener, unsubscribe, handlers } = subscribe()

      unsubscribe()
      visit(createStorage())

      expect(listener).not.toHaveBeenCalled()
      expect(handlers.size).toBe(0)
    })
  })
})
