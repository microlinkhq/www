import { describe, expect, test } from 'vitest'
import {
  averageWithoutUrl,
  benchmarkClaims,
  breakableName,
  displayedTotal,
  fieldClaims,
  formatDuration,
  microlinkDelta,
  ordinal,
  percentDifference,
  percentFaster,
  percentSlower,
  relativeSpeed,
  speedRatio
} from '../../../../../src/components/patterns/SpeedSection/claims'
import {
  SCREENSHOT_API_BENCHMARK,
  benchmarkAgainst
} from '../../../../../src/components/patterns/SpeedSection/screenshot-api-benchmark'

const BENCHMARK = {
  timestamp: '2026-03',
  results: {
    microlink: {
      summary: { avgColdDuration: 4111.84 },
      perUrl: [
        { url: 'https://www.vercel.com', coldDuration: 5000 },
        { url: 'https://www.example.com', coldDuration: 1000 }
      ]
    },
    rival: {
      summary: { avgColdDuration: 7334.22 },
      perUrl: [
        { url: 'https://www.example.com', coldDuration: 2700 },
        { url: 'https://www.vercel.com', coldDuration: 6000 }
      ]
    }
  }
}

describe('benchmark claims', () => {
  test('formats durations as whole milliseconds with a non-breaking space', () => {
    expect(formatDuration(27153.57)).toBe('27,154\u00a0ms')
    expect(formatDuration(4111.84)).toBe('4,112\u00a0ms')
  })

  test('totals the rounded rows so the total matches what the table shows', () => {
    const runs = [
      { coldDuration: 1000.4 },
      { coldDuration: 2000.4 },
      { coldDuration: 3000.4 }
    ]
    expect(displayedTotal(runs)).toBe(6000)
  })

  test('derives the ratio and the percent slower from the same averages', () => {
    expect(speedRatio(7334.22, 4111.84)).toBe('1.8')
    expect(percentSlower(7334.22, 4111.84)).toBe(78)
  })

  test('summarizes a run against one competitor', () => {
    expect(benchmarkClaims(BENCHMARK, 'rival')).toEqual({
      run: 'March 2026',
      urls: 2,
      microlinkAverage: '4,112\u00a0ms',
      competitorAverage: '7,334\u00a0ms',
      averageRatio: '1.8',
      percentSlower: 78,
      widestGap: {
        host: 'example.com',
        microlink: '1,000\u00a0ms',
        competitor: '2,700\u00a0ms',
        ratio: '2.7'
      }
    })
  })

  test('skips a url the competitor did not run', () => {
    const claims = benchmarkClaims(
      {
        ...BENCHMARK,
        results: {
          ...BENCHMARK.results,
          rival: {
            ...BENCHMARK.results.rival,
            perUrl: [{ url: 'https://www.vercel.com', coldDuration: 6000 }]
          }
        }
      },
      'rival'
    )
    expect(claims.widestGap.host).toBe('vercel.com')
    expect(claims.widestGap.ratio).toBe('1.2')
  })

  test('reports no gap when no url matches', () => {
    const claims = benchmarkClaims(
      {
        ...BENCHMARK,
        results: {
          ...BENCHMARK.results,
          rival: {
            ...BENCHMARK.results.rival,
            perUrl: [{ url: 'https://other.example', coldDuration: 9000 }]
          }
        }
      },
      'rival'
    )
    expect(claims.widestGap).toEqual({
      host: '',
      microlink: '',
      competitor: '',
      ratio: '0.0'
    })
  })

  test('reads full ISO timestamps as the same month', () => {
    const claims = benchmarkClaims(
      { ...BENCHMARK, timestamp: '2026-04-30T23:00:00Z' },
      'rival'
    )
    expect(claims.run).toBe('April 2026')
  })
})

describe('relativeSpeed', () => {
  test('frames the gap as the same ratio the headline uses', () => {
    expect(relativeSpeed(8142.6, 4111.84)).toBe('2.0×\u00a0slower')
    expect(relativeSpeed(4111.84, 4111.84)).toBe('1.0×\u00a0slower')
  })

  test('says faster when the competitor beats Microlink', () => {
    expect(relativeSpeed(3000, 4500)).toBe('1.5×\u00a0faster')
  })
})

describe('breakableName', () => {
  test('lets a column header wrap between the words of a provider name', () => {
    expect(breakableName('Screenshot\u00a0Machine')).toBe('Screenshot Machine')
    expect(breakableName('Screenshotlayer')).toBe('Screenshotlayer')
  })
})

describe('percentDifference', () => {
  test('signs the change against the baseline, rounded', () => {
    expect(percentDifference(6361, 14233)).toBe('-55%')
    expect(percentDifference(3435, 1968)).toBe('+75%')
    expect(percentDifference(1000, 1000)).toBe('0%')
  })

  test('stays empty when the baseline cannot divide', () => {
    expect(percentDifference(1000, 0)).toBeNull()
  })
})

describe('microlinkDelta', () => {
  test('compares Microlink with the fastest other service', () => {
    expect(microlinkDelta([5000, 8000, 4000], ['microlink', 'a', 'b'])).toBe(
      '+25%'
    )
  })

  test('a missing measurement is never shown as a reduction', () => {
    expect(microlinkDelta([null, 8000], ['microlink', 'a'])).toBeNull()
    expect(microlinkDelta([0, 8000], ['microlink', 'a'])).toBeNull()
    expect(microlinkDelta([5000, null, 4000], ['microlink', 'a', 'b'])).toBe(
      '+25%'
    )
    expect(microlinkDelta([5000, null], ['microlink', 'a'])).toBeNull()
  })

  test('stays empty when Microlink is absent or the only service', () => {
    expect(microlinkDelta([1000, 2000], ['a', 'b'])).toBeNull()
    expect(microlinkDelta([1000], ['microlink'])).toBeNull()
  })
})

describe('fieldClaims', () => {
  const FIELD = {
    timestamp: '2026-03',
    results: {
      microlink: {
        name: 'Microlink',
        summary: { avgColdDuration: 4000 },
        perUrl: [{ url: 'https://example.com', coldDuration: 4000 }]
      },
      slow: {
        name: 'Slow',
        summary: { avgColdDuration: 10000 },
        perUrl: [{ url: 'https://example.com', coldDuration: 10000 }]
      },
      close: {
        name: 'Close',
        summary: { avgColdDuration: 5000 },
        perUrl: [{ url: 'https://example.com', coldDuration: 5000 }]
      }
    }
  }

  test('names the runner-up and the slowest by average, not by key order', () => {
    const claims = fieldClaims(FIELD)
    expect(claims.runnerUp).toEqual({
      name: 'Close',
      average: '5,000\u00a0ms',
      ratio: '1.3',
      percentFaster: 20
    })
    expect(claims.slowest).toEqual({
      name: 'Slow',
      average: '10,000\u00a0ms',
      ratio: '2.5',
      percentFaster: 60
    })
    expect(claims.microlinkAverage).toBe('4,000\u00a0ms')
    expect(claims.competitors).toBe(2)
    expect(claims.urls).toBe(1)
    expect(claims.run).toBe('March 2026')
  })

  test('percent faster is the share of time saved against the competitor', () => {
    expect(percentFaster(7711.14, 4111.84)).toBe(47)
    expect(percentFaster(5915.71, 4111.84)).toBe(30)
  })

  test('the published screenshot API run backs every range we print', () => {
    const claims = fieldClaims(SCREENSHOT_API_BENCHMARK)
    expect(claims.runnerUp.name).toBe('ScreenshotAPI')
    expect(claims.runnerUp.percentFaster).toBe(30)
    expect(claims.slowest.name).toBe('ApiFlash')
    expect(claims.slowest.percentFaster).toBe(57)
    expect(claims.competitors).toBe(5)
    expect(claims.urls).toBe(7)
  })

  test('every per-competitor copy is the same measurement as the full run', () => {
    for (const key of Object.keys(SCREENSHOT_API_BENCHMARK.results)) {
      const subset = benchmarkAgainst(key)
      expect(subset.results[key]).toBe(SCREENSHOT_API_BENCHMARK.results[key])
      expect(subset.results.microlink).toBe(
        SCREENSHOT_API_BENCHMARK.results.microlink
      )
    }
  })
})

describe('ordinal', () => {
  test('suffix covers every en-US ordinal category', () => {
    const rules = new Intl.PluralRules('en-US', { type: 'ordinal' })
    const expected = { one: 'st', two: 'nd', few: 'rd', other: 'th' }
    const seen = new Map()
    for (let n = 0; n <= 100; n++) {
      const category = rules.select(n)
      if (!seen.has(category)) seen.set(category, n)
    }
    expect([...seen.keys()].sort()).toEqual(Object.keys(expected).sort())
    for (const [category, n] of seen) {
      expect(ordinal(n)).toBe(`${n}${expected[category]}`)
    }
  })
})

describe('averageWithoutUrl', () => {
  test('recomputes the average without one URL and ranks it against full averages', () => {
    expect(
      averageWithoutUrl(
        SCREENSHOT_API_BENCHMARK,
        'apiflash',
        'https://www.framer.com'
      )
    ).toEqual({
      host: 'framer.com',
      average: '9,463\u00a0ms',
      averageWithout: '6,515\u00a0ms',
      rank: 4,
      fasterNames: ['Microlink', 'ScreenshotAPI', 'Screenshot\u00a0Machine']
    })
  })

  test('ranks first when nothing else is faster', () => {
    const benchmark = {
      results: {
        a: {
          name: 'A',
          summary: { avgColdDuration: 300 },
          perUrl: [
            { url: 'https://x.test', coldDuration: 100 },
            { url: 'https://y.test', coldDuration: 500 }
          ]
        },
        b: { name: 'B', summary: { avgColdDuration: 200 }, perUrl: [] }
      }
    }
    expect(averageWithoutUrl(benchmark, 'a', 'https://y.test')).toMatchObject({
      rank: 1,
      fasterNames: []
    })
  })

  test('never ranks the provider against its own full average', () => {
    const benchmark = {
      results: {
        a: {
          name: 'A',
          summary: { avgColdDuration: 300 },
          perUrl: [
            { url: 'https://x.test', coldDuration: 100 },
            { url: 'https://y.test', coldDuration: 500 }
          ]
        }
      }
    }
    expect(averageWithoutUrl(benchmark, 'a', 'https://x.test')).toMatchObject({
      averageWithout: '500 ms',
      rank: 1,
      fasterNames: []
    })
  })
})

describe('benchmark page prose', () => {
  const urlsFasterThanMicrolink = key => {
    const { microlink } = SCREENSHOT_API_BENCHMARK.results
    return SCREENSHOT_API_BENCHMARK.results[key].perUrl.filter(
      ({ url, coldDuration }) =>
        coldDuration <
        microlink.perUrl.find(run => run.url === url).coldDuration
    ).length
  }

  test('ScreenshotAPI and Screenshot Machine were each faster than Microlink on one URL', () => {
    expect(urlsFasterThanMicrolink('screenshotapi')).toBe(1)
    expect(urlsFasterThanMicrolink('screenshotmachine')).toBe(1)
  })
})
