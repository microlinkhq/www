import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import {
  AD_CLICK_STORAGE_KEY,
  ATTRIBUTION_MAX_AGE_MS,
  ATTRIBUTION_STORAGE_KEY,
  ATTRIBUTION_VALUE_MAX_LENGTH,
  clearAttribution,
  getAdClick,
  getAttribution,
  normalizePath,
  onAttributionChange,
  parseUtms,
  recordAttribution,
  referrerHost,
  truncate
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

const VISIT_ID = '0b7f3c1e-5d2a-4c8b-9e6f-1a2b3c4d5e6f'

const storedAdClick = storage => JSON.parse(storage.data[AD_CLICK_STORAGE_KEY])

const stored = storage => JSON.parse(storage.data[ATTRIBUTION_STORAGE_KEY])

describe('attribution', () => {
  beforeEach(() => {
    vi.stubGlobal('window', { localStorage: createStorage() })
    vi.stubGlobal('crypto', { randomUUID: () => VISIT_ID })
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

  describe('truncate', () => {
    it('never leaves half an emoji at the cut', () => {
      expect(truncate(`${'x'.repeat(199)}😀`)).toBe('x'.repeat(199))
      expect(truncate(`${'x'.repeat(198)}😀`)).toBe(`${'x'.repeat(198)}😀`)
    })

    it('repairs a value stored with half an emoji', () => {
      expect(truncate('a\ud83db')).toBe('ab')
      expect(truncate('\ud83d')).toBeUndefined()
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
        vid: VISIT_ID,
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
        vid: VISIT_ID,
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

  describe('journey id', () => {
    const legacy = {
      landing: '/pdf',
      utm_source: 'google',
      first_seen_at: new Date(NOW).toISOString()
    }

    const visitWith = (entry, now = NOW + 1000) => {
      const storage = createStorage({
        [ATTRIBUTION_STORAGE_KEY]: JSON.stringify(entry)
      })
      recordAttribution({ location: location('/pricing'), now, storage })
      return stored(storage)
    }

    it('is added to an entry stored without one, keeping its other fields', () => {
      expect(visitWith(legacy)).toEqual({ ...legacy, vid: VISIT_ID })
    })

    it('stays the same on later visits', () => {
      const vid = '11111111-2222-4333-8444-555555555555'
      expect(visitWith({ ...legacy, vid }).vid).toBe(vid)
    })

    it('is replaced when the stored one is not a lowercase UUID v4', () => {
      expect(visitWith({ ...legacy, vid: 'not-a-uuid' }).vid).toBe(VISIT_ID)
    })

    it('expires with its entry', () => {
      const vid = '11111111-2222-4333-8444-555555555555'
      expect(
        visitWith({ ...legacy, vid }, NOW + ATTRIBUTION_MAX_AGE_MS + 1).vid
      ).toBe(VISIT_ID)
    })

    it.each([
      ['crypto', undefined],
      ['randomUUID', {}]
    ])('is skipped without %s', (_, crypto) => {
      vi.stubGlobal('crypto', crypto)
      expect(visitWith(legacy)).toEqual(legacy)
    })
  })

  describe('last ad click', () => {
    const land = (storage, pathname, search, now = NOW) =>
      recordAttribution({ location: location(pathname, search), now, storage })

    const landOnce = (search, pathname = '/markdown') => {
      const storage = createStorage()
      land(storage, pathname, search)
      return getAdClick({ now: NOW, storage })
    }

    it('is stored from a click id and the campaign Google adds', () => {
      expect(landOnce('?gclid=TeSter-123&gad_campaignid=246')).toEqual({
        gclid: 'TeSter-123',
        ad_campaign: '246',
        ad_landing: '/markdown',
        ad_at: '2026-10-07T10:00:00.000Z'
      })
    })

    it('reads campaign, keyword and creative from the utms', () => {
      expect(
        landOnce(
          '?utm_medium=cpc&utm_campaign=246&utm_term=url%20to%20markdown&utm_content=835',
          '/markdown/'
        )
      ).toEqual({
        ad_campaign: '246',
        ad_term: 'url to markdown',
        ad_content: '835',
        ad_landing: '/markdown',
        ad_at: '2026-10-07T10:00:00.000Z'
      })
    })

    it('prefers gad_campaignid over utm_campaign', () => {
      expect(
        landOnce('?gclid=a&gad_campaignid=1&utm_campaign=2').ad_campaign
      ).toBe('1')
    })

    it.each(['gclid', 'gbraid', 'wbraid'])('accepts %s', key => {
      expect(landOnce(`?${key}=Ab_-9`)[key]).toBe('Ab_-9')
    })

    it.each(['cpc', 'PPC', 'Paid'])('accepts the %s medium', medium => {
      expect(landOnce(`?utm_medium=${medium}`)).toBeDefined()
    })

    it.each([
      ['', 'no params'],
      ['?utm_source=google&utm_medium=email', 'another medium'],
      ['?utm_medium=cpc-brand', 'a medium that only starts like a paid one'],
      ['?gad_campaignid=246&gad_source=1', 'a campaign without a click id'],
      ['?gclid=', 'an empty click id'],
      ['?gclid=a%20b', 'a click id with a space'],
      ['?gclid=a.b', 'a click id with a dot'],
      [`?gclid=${'a'.repeat(301)}`, 'a click id over 300 characters']
    ])('ignores %s (%s)', search => {
      expect(landOnce(search)).toBeUndefined()
    })

    it('keeps a 300 character click id whole', () => {
      expect(landOnce(`?gclid=${'aB'.repeat(150)}`).gclid).toBe(
        'aB'.repeat(150)
      )
    })

    it('drops only the invalid click id of a paid landing', () => {
      const click = landOnce('?utm_medium=cpc&gclid=a.b&gbraid=ok')
      expect(click).toMatchObject({ gbraid: 'ok' })
      expect(click).not.toHaveProperty('gclid')
    })

    it('drops placeholders Google did not resolve', () => {
      const click = landOnce(
        '?gclid=a&gad_campaignid={campaignid}&utm_campaign=246&utm_term={keyword}&utm_content=%7Bcreative%7D'
      )
      expect(click.ad_campaign).toBe('246')
      expect(click).not.toHaveProperty('ad_term')
      expect(click).not.toHaveProperty('ad_content')
    })

    it('leaves the first touch of an earlier visit untouched', () => {
      const storage = createStorage()
      land(storage, '/', '?utm_source=chatgpt.com')
      const firstTouch = stored(storage)
      land(
        storage,
        '/markdown',
        '?gclid=a&utm_source=google&utm_medium=cpc&utm_campaign=246',
        NOW + 1000
      )
      expect(stored(storage)).toEqual(firstTouch)
      expect(storedAdClick(storage)).toMatchObject({
        gclid: 'a',
        ad_campaign: '246'
      })
    })

    it('is replaced whole by a newer one', () => {
      const storage = createStorage()
      land(
        storage,
        '/markdown',
        '?gclid=a&gad_campaignid=1&utm_term=api&utm_content=835'
      )
      land(storage, '/pdf', '?wbraid=b', NOW + 1000)
      expect(storedAdClick(storage)).toEqual({
        wbraid: 'b',
        ad_landing: '/pdf',
        ad_at: '2026-10-07T10:00:01.000Z'
      })
    })

    it('survives later visits that are not ad clicks', () => {
      const storage = createStorage()
      land(storage, '/markdown', '?gclid=a')
      land(storage, '/pricing', '?utm_source=news', NOW + 1000)
      expect(storedAdClick(storage)).toMatchObject({ gclid: 'a' })
    })

    it('keeps its time when the same landing loads again', () => {
      const storage = createStorage()
      land(storage, '/markdown', '?gclid=a')
      land(storage, '/markdown', '?gclid=a', NOW + 60000)
      expect(storedAdClick(storage).ad_at).toBe('2026-10-07T10:00:00.000Z')
    })

    describe.each(['reload', 'back_forward'])('on a %s', type => {
      const repeat = (storage, search) => {
        vi.stubGlobal('performance', { getEntriesByType: () => [{ type }] })
        land(storage, '/markdown', search, NOW + 60000)
      }

      it('keeps the time of a paid landing without a click id', () => {
        const storage = createStorage()
        land(storage, '/markdown', '?utm_medium=cpc&utm_campaign=246')
        repeat(storage, '?utm_medium=cpc&utm_campaign=246')
        expect(storedAdClick(storage).ad_at).toBe('2026-10-07T10:00:00.000Z')
      })

      it('keeps the newer click of another tab', () => {
        const storage = createStorage()
        land(storage, '/markdown', '?gclid=a')
        land(storage, '/pdf', '?gclid=b', NOW + 1000)
        repeat(storage, '?gclid=a')
        expect(storedAdClick(storage).gclid).toBe('b')
      })

      it('is stored when there is none', () => {
        const storage = createStorage()
        repeat(storage, '?gclid=a')
        expect(storedAdClick(storage).gclid).toBe('a')
      })

      it.each(['?gclid=a', '?utm_medium=cpc'])(
        'does not bring back the expired click of %s',
        search => {
          const storage = createStorage()
          const expiredAt = NOW + ATTRIBUTION_MAX_AGE_MS + 1
          land(storage, '/markdown', search)
          expect(getAdClick({ now: expiredAt, storage })).toBeUndefined()
          vi.stubGlobal('performance', { getEntriesByType: () => [{ type }] })
          land(storage, '/markdown', search, expiredAt)
          land(storage, '/markdown', search, expiredAt + 1000)
          expect(getAdClick({ now: expiredAt + 1000, storage })).toBeUndefined()
          expect(storage.data[AD_CLICK_STORAGE_KEY]).toBe('expired')
        }
      )
    })

    it('stays expired when its marker cannot be written', () => {
      const storage = createStorage()
      const now = NOW + ATTRIBUTION_MAX_AGE_MS + 1
      land(storage, '/markdown', '?gclid=a')
      const { setItem } = storage
      storage.setItem = () => {
        storage.setItem = setItem
        throw new Error('QuotaExceededError')
      }
      recordAttribution({
        location: location('/markdown', '?gclid=a'),
        now,
        storage,
        replacesAdClick: false
      })
      expect(getAdClick({ now, storage })).toBeUndefined()
      expect(storage.data[AD_CLICK_STORAGE_KEY]).toBe('expired')
    })

    it('is stored again when an ad is clicked after the last one expired', () => {
      const storage = createStorage()
      const now = NOW + ATTRIBUTION_MAX_AGE_MS + 1
      land(storage, '/markdown', '?gclid=a')
      expect(getAdClick({ now, storage })).toBeUndefined()
      land(storage, '/pdf', '?gclid=b', now)
      expect(storedAdClick(storage).gclid).toBe('b')
    })

    it('is new when the same paid landing without a click id is visited again', () => {
      const storage = createStorage()
      vi.stubGlobal('performance', {
        getEntriesByType: () => [{ type: 'navigate' }]
      })
      land(storage, '/markdown', '?utm_medium=cpc')
      land(storage, '/markdown', '?utm_medium=cpc', NOW + 1000)
      expect(storedAdClick(storage).ad_at).toBe('2026-10-07T10:00:01.000Z')
    })

    it('stays when an older landing is recorded again', () => {
      const storage = createStorage()
      const resume = search =>
        recordAttribution({
          location: location('/markdown', search),
          now: NOW + 1000,
          storage,
          replacesAdClick: false
        })
      resume('?gclid=a')
      expect(storedAdClick(storage).gclid).toBe('a')
      land(storage, '/pdf', '?gclid=b', NOW + 2000)
      resume('?gclid=a')
      expect(storedAdClick(storage).gclid).toBe('b')
    })

    it('is neither read nor kept once consent was denied elsewhere', () => {
      const storage = createStorage()
      land(storage, '/markdown', '?gclid=a')
      vi.stubGlobal('window', {
        localStorage: createStorage({ 'microlink-cookie-consent': 'denied' })
      })
      expect(getAdClick({ now: NOW, storage })).toBeUndefined()
      expect(getAttribution({ now: NOW, storage })).toBeUndefined()
      expect(storage.data).toEqual({})
    })

    it('expires on its own while the first touch lives', () => {
      const storage = createStorage()
      const lateVisit = NOW + ATTRIBUTION_MAX_AGE_MS - 1000
      land(storage, '/markdown', '?gclid=a')
      storage.data[ATTRIBUTION_STORAGE_KEY] = JSON.stringify({
        landing: '/pdf',
        first_seen_at: new Date(lateVisit).toISOString()
      })
      const now = NOW + ATTRIBUTION_MAX_AGE_MS + 1
      expect(getAdClick({ now, storage })).toBeUndefined()
      expect(getAttribution({ now, storage })).toMatchObject({
        landing: '/pdf'
      })
    })

    it('outlives an older first touch', () => {
      const storage = createStorage()
      land(storage, '/pdf', '')
      land(storage, '/markdown', '?gclid=a', NOW + 1000)
      const now = NOW + ATTRIBUTION_MAX_AGE_MS + 1
      expect(getAttribution({ now, storage })).toBeUndefined()
      expect(getAdClick({ now, storage })).toMatchObject({ gclid: 'a' })
    })

    it('ignores corrupted entries', () => {
      const storage = createStorage({ [AD_CLICK_STORAGE_KEY]: '{not json' })
      expect(getAdClick({ now: NOW, storage })).toBeUndefined()
    })

    it('tolerates storage that throws or is missing', () => {
      const storage = throwingStorage()
      expect(() => land(storage, '/markdown', '?gclid=a')).not.toThrow()
      expect(getAdClick({ storage })).toBeUndefined()
      vi.stubGlobal('window', undefined)
      expect(getAdClick()).toBeUndefined()
    })

    it('is not stored, and both entries go, once consent was denied', () => {
      const storage = createStorage()
      land(storage, '/markdown', '?gclid=a')
      expect(Object.keys(storage.data)).toHaveLength(2)
      vi.stubGlobal('window', {
        localStorage: createStorage({ 'microlink-cookie-consent': 'denied' })
      })
      land(storage, '/markdown', '?gclid=b', NOW + 1000)
      expect(storage.data).toEqual({})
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
    it('removes both entries and tolerates storage errors', () => {
      const storage = createStorage()
      recordAttribution({
        location: location('/markdown', '?gclid=a'),
        now: NOW,
        storage
      })
      expect(Object.keys(storage.data)).toHaveLength(2)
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

      expect(listener).not.toHaveBeenCalled()
      unsubscribe()
    })

    it('fires on a clear even when storage refuses it', () => {
      const { listener, unsubscribe } = subscribe()

      clearAttribution({ storage: throwingStorage() })

      expect(listener).toHaveBeenCalledTimes(1)
      unsubscribe()
    })

    it('fires for another tab only when the visit can have changed', () => {
      const { listener, unsubscribe, fromAnotherTab } = subscribe()

      fromAnotherTab('microlink.other')
      expect(listener).not.toHaveBeenCalled()

      fromAnotherTab(ATTRIBUTION_STORAGE_KEY)
      fromAnotherTab(AD_CLICK_STORAGE_KEY)
      fromAnotherTab('microlink-cookie-consent')
      fromAnotherTab(null)
      expect(listener).toHaveBeenCalledTimes(4)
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
