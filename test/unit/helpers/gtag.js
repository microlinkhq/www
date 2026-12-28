import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const KEY = 'microlink-cookie-consent'

describe('stored consent', () => {
  let saved
  let refusesWrites
  let gtag

  beforeEach(async () => {
    saved = {}
    refusesWrites = false
    vi.stubGlobal('window', {
      localStorage: {
        getItem: key => saved[key] ?? null,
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

  it.each([
    [undefined, 'denied'],
    ['granted', 'denied'],
    ['denied', 'granted']
  ])('with %s saved, keeps a failed %s for the page', (before, choice) => {
    if (before) saved[KEY] = before
    refusesWrites = true
    gtag.updateConsent(choice)
    expect(gtag.getStoredConsent()).toBe(choice)
    expect(gtag.getStoredConsent()).toBe(choice)
  })

  it.each([
    ['granted', 'denied'],
    ['denied', 'granted']
  ])('a failed %s gives way to a later %s from another tab', (own, other) => {
    refusesWrites = true
    gtag.updateConsent(own)
    saved[KEY] = other
    expect(gtag.getStoredConsent()).toBe(other)
  })
})
