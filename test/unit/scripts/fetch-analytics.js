import { expect, describe, it, vi } from 'vitest'

import fetchAnalytics, {
  roundPretty,
  parseCdnEdges,
  collectAnalytics,
  sumCompleteDays
} from '../../../scripts/fetch-data/providers/fetch-analytics'

describe('roundPretty', () => {
  it('rounds down to two significant figures keeping the unit', () => {
    expect(roundPretty(145159956)).toBe('140M')
    expect(roundPretty(778400000)).toBe('770M')
    expect(roundPretty(245145473)).toBe('240M')
    expect(roundPretty(82906227)).toBe('82M')
    expect(roundPretty(800000000)).toBe('800M')
  })

  it('never rounds up past the real count', () => {
    expect(roundPretty(149999999)).toBe('140M')
    expect(roundPretty(9999999)).toBe('9.9M')
  })

  it('switches unit across magnitudes', () => {
    expect(roundPretty(1234567890)).toBe('1.2B')
    expect(roundPretty(1000000000)).toBe('1B')
    expect(roundPretty(999999999)).toBe('990M')
    expect(roundPretty(1000000)).toBe('1M')
    expect(roundPretty(999999)).toBe('990K')
    expect(roundPretty(45678)).toBe('45K')
    expect(roundPretty(1000)).toBe('1K')
    expect(roundPretty(999)).toBe('990')
    expect(roundPretty(7)).toBe('7')
    expect(roundPretty(1)).toBe('1')
  })

  it('throws on unexpected input instead of writing garbage', () => {
    expect(() => roundPretty(0)).toThrow('ANALYTICS_REQS_UNEXPECTED')
    expect(() => roundPretty(-5)).toThrow('ANALYTICS_REQS_UNEXPECTED')
    expect(() => roundPretty(NaN)).toThrow('ANALYTICS_REQS_UNEXPECTED')
    expect(() => roundPretty(undefined)).toThrow('ANALYTICS_REQS_UNEXPECTED')
    expect(() => roundPretty('145M')).toThrow('ANALYTICS_REQS_UNEXPECTED')
  })
})

const dayKey = offset =>
  new Date(Date.UTC(2026, 11, 24 - offset)).toISOString().slice(0, 10)

const daysOf = (count, reqsFor) =>
  Object.fromEntries(
    Array.from({ length: count }, (_, offset) => [
      dayKey(offset),
      { reqs: reqsFor(offset) }
    ])
  )

describe('sumCompleteDays', () => {
  it('adds the 30 days before today, leaving today out', () => {
    const byDay = daysOf(40, offset => (offset === 0 ? 1e9 : offset))
    const expected = Array.from({ length: 30 }, (_, i) => i + 1).reduce(
      (a, b) => a + b
    )
    expect(sumCompleteDays(byDay, '2026-12-24')).toBe(expected)
  })

  it('does not depend on the order the API lists days in', () => {
    const byDay = daysOf(31, () => 2)
    const reversed = Object.fromEntries(Object.entries(byDay).reverse())
    expect(sumCompleteDays(reversed, '2026-12-24')).toBe(60)
  })

  it('throws instead of reaching past 30 days when one is missing', () => {
    const byDay = daysOf(40, () => 1)
    delete byDay[dayKey(5)]
    expect(() => sumCompleteDays(byDay, '2026-12-24')).toThrow(
      'ANALYTICS_DAYS_MISSING'
    )
  })

  it('throws when fewer than 30 complete days are available', () => {
    expect(() =>
      sumCompleteDays(
        daysOf(30, () => 1),
        '2026-12-24'
      )
    ).toThrow('ANALYTICS_DAYS_MISSING')
  })
})

describe('collectAnalytics', () => {
  it('counts requests over the last 30 complete days, keeping the month fields', async () => {
    const fetchMock = vi
      .spyOn(globalThis, 'fetch')
      .mockImplementation(async url => {
        if (String(url).includes('cloudflare.com')) {
          return { text: async () => '337 cities · 8 regions' }
        }
        return {
          json: async () => ({
            byMonth: {
              current: { reqs: 1 },
              previous: { reqs: 1, reqs_pretty: '999M', bytes: 5 }
            },
            byDay: daysOf(31, offset => (offset === 0 ? 1e9 : 7456230))
          })
        }
      })
    try {
      const [row] = await collectAnalytics(new Date('2026-12-24T10:00:00Z'))
      expect(row).toMatchObject({
        reqs: 223686900,
        reqs_pretty: '220M',
        bytes: 5,
        cdn_edges: 337
      })
    } finally {
      fetchMock.mockRestore()
    }
  })

  it('is the function the provider runs', () => {
    expect(String(fetchAnalytics)).toContain('collectAnalytics')
  })
})

describe('parseCdnEdges', () => {
  it('extracts the city count from the network summary', () => {
    expect(
      parseCdnEdges(
        '<small data-cms-type="text">337 cities · 8 regions</small>'
      )
    ).toBe(337)
  })

  it('ignores per-region breakdown numbers before the summary', () => {
    const html =
      '<h6>55 cities</h6><p>North America</p><h6>67 cities</h6><p>Europe</p>' +
      '<small data-cms-type="text">337 cities · 8 regions</small>'
    expect(parseCdnEdges(html)).toBe(337)
  })

  it('handles thousands separators', () => {
    expect(parseCdnEdges('1,024 cities · 12 regions')).toBe(1024)
  })

  it('throws when the summary is missing', () => {
    expect(() => parseCdnEdges('<p>no network data here</p>')).toThrow(
      'CDN_EDGES_NOT_FOUND'
    )
  })
})

describe('a response without a previous month', () => {
  it('fails the fetch instead of saving a row with no bytes', async () => {
    const fetchMock = vi
      .spyOn(globalThis, 'fetch')
      .mockImplementation(async () => ({
        text: async () => '337 cities … 13,000 regions',
        json: async () => ({
          byMonth: { current: { reqs: 1 } },
          byDay: daysOf(31, () => 2)
        })
      }))
    try {
      await expect(
        collectAnalytics(new Date('2026-12-24T10:00:00Z'))
      ).rejects.toThrow('ANALYTICS_MONTH_MISSING')
    } finally {
      fetchMock.mockRestore()
    }
  })
})
