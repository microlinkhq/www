import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const KEY = 'microlink-cookie-consent'

describe('stored consent', () => {
  let saved
  let refusesWrites
  let refusesReads
  let gtag

  beforeEach(async () => {
    saved = {}
    refusesWrites = false
    refusesReads = false
    vi.stubGlobal('window', {
      localStorage: {
        getItem: key => {
          if (refusesReads) throw new Error('SecurityError')
          return saved[key] ?? null
        },
        setItem: (key, value) => {
          if (refusesWrites) throw new Error('QuotaExceededError')
          saved[key] = value
        }
      }
    })
    vi.resetModules()
    gtag = await import('../../../src/helpers/gtag.js')
  })

  afterEach(() => vi.unstubAllGlobals())

  it('is the saved choice', () => {
    gtag.updateConsent('granted')
    expect(saved[KEY]).toBe('granted')
    expect(gtag.getStoredConsent()).toBe('granted')
  })

  it.each([undefined, 'granted', 'denied'])(
    'with %s saved, a denial that cannot be saved holds on the page',
    before => {
      if (before) saved[KEY] = before
      refusesWrites = true
      gtag.updateConsent('denied')
      expect(gtag.getStoredConsent()).toBe('denied')
      expect(gtag.getStoredConsent()).toBe('denied')
    }
  )

  it('an unsaved denial survives reads that fail', () => {
    saved[KEY] = 'granted'
    refusesWrites = true
    gtag.updateConsent('denied')
    refusesReads = true
    expect(gtag.getStoredConsent()).toBe('denied')
    refusesReads = false
    expect(gtag.getStoredConsent()).toBe('denied')
  })

  it('an unsaved denial holds when the choice before it was unreadable', () => {
    saved[KEY] = 'granted'
    refusesWrites = true
    refusesReads = true
    gtag.updateConsent('denied')
    refusesReads = false
    expect(gtag.getStoredConsent()).toBe('denied')
  })

  it('an unsaved denial gives way to a later grant from another tab', () => {
    refusesWrites = true
    gtag.updateConsent('denied')
    saved[KEY] = 'granted'
    expect(gtag.getStoredConsent()).toBe('granted')
  })

  it('an unsaved denial is undone by accepting on the same page', () => {
    refusesWrites = true
    gtag.updateConsent('denied')
    gtag.updateConsent('granted')
    expect(gtag.getStoredConsent()).toBeUndefined()
  })

  it.each([undefined, 'denied'])(
    'with %s saved, a grant that cannot be saved never hides a denial',
    before => {
      if (before) saved[KEY] = before
      refusesWrites = true
      gtag.updateConsent('granted')
      expect(gtag.getStoredConsent()).toBe(before)
      saved[KEY] = 'denied'
      expect(gtag.getStoredConsent()).toBe('denied')
    }
  )
})
