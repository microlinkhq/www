import { expect, test } from 'vitest'
import { SCREENSHOT_API_BENCHMARK } from '../../../../../src/components/patterns/SpeedSection/screenshot-api-benchmark'

const REPO =
  'gh/microlinkhq/screenshot-benchmark@f49fd31be13bca306b6550aceed6e4d15e0182bc'
const LISTING_URL = `https://data.jsdelivr.com/v1/packages/${REPO}?structure=flat`
const FILE_URL = `https://cdn.jsdelivr.net/${REPO}`
const REQUEST_TIMEOUT = 15_000
const TEST_TIMEOUT = 60_000
const PRECISION_MS = 0.01
const EXPECTED_RUNS = 10
const EXPECTED_UNUSABLE_CAPTURES = 3
const UNUSABLE_CAPTURES_PROVIDER = 'screenshotapi'
const RUN_DAY = '2026-03-10'
const HOUR_MS = 60 * 60 * 1000
const RUN_WINDOW_MS = { min: 2 * HOUR_MS, max: 3 * HOUR_MS }
const APIFLASH_FRAMER_MS = { min: 24_000, max: 31_000 }
const PROVIDERS_WITH_CACHED_TIME = 4

const getJson = async url => {
  const response = await fetch(url, {
    signal: AbortSignal.timeout(REQUEST_TIMEOUT)
  })
  expect(response.status, url).toBe(200)
  return response.json()
}

const fetchRuns = async month => {
  const { files } = await getJson(LISTING_URL)
  return Promise.all(
    files
      .filter(({ name }) => name.startsWith(`/runs/${month}/`))
      .filter(({ name }) => name.endsWith('.json'))
      .map(({ name }) => getJson(`${FILE_URL}${name}`))
  )
}

const isUsable = sample => sample.success && sample.error === null

const samplesOf = (runs, provider, url) =>
  runs.map(run => run.results[provider].perUrl.find(p => p.url === url))

const withoutSlowest = durations =>
  [...durations].sort((a, b) => a - b).slice(0, -1)

const mean = values => values.reduce((a, b) => a + b, 0) / values.length

const publishedCell = (runs, provider, url) =>
  mean(
    withoutSlowest(
      samplesOf(runs, provider, url)
        .filter(isUsable)
        .map(sample => sample.coldDuration)
    )
  )

test('a capture is used only when it succeeded and recorded no error', () => {
  const url = 'https://example.com'
  const run = (success, error, coldDuration) => ({
    results: {
      provider: {
        perUrl: [{ url, success, error, coldDuration }]
      }
    }
  })
  expect(
    publishedCell(
      [
        run(true, null, 10),
        run(true, 'timeout', 500),
        run(false, null, 500),
        run(false, 'timeout', 500),
        run(true, null, 30)
      ],
      'provider',
      url
    )
  ).toBe(10)
})

test(
  'every published cell is the mean of the usable raw captures without the slowest one',
  async () => {
    const { timestamp, results } = SCREENSHOT_API_BENCHMARK
    const runs = await fetchRuns(timestamp)
    expect(runs).toHaveLength(EXPECTED_RUNS)

    const unusableProviders = Object.entries(results).flatMap(
      ([provider, { perUrl }]) =>
        perUrl.flatMap(({ url }) =>
          samplesOf(runs, provider, url)
            .filter(sample => !isUsable(sample))
            .map(() => provider)
        )
    )
    expect(unusableProviders).toEqual(
      Array(EXPECTED_UNUSABLE_CAPTURES).fill(UNUSABLE_CAPTURES_PROVIDER)
    )

    for (const [provider, { perUrl, summary }] of Object.entries(results)) {
      for (const { url, coldDuration } of perUrl) {
        expect(
          Math.abs(publishedCell(runs, provider, url) - coldDuration),
          `${provider} ${url}`
        ).toBeLessThanOrEqual(PRECISION_MS)
      }
      expect(
        Math.abs(
          mean(perUrl.map(run => run.coldDuration)) - summary.avgColdDuration
        ),
        `${provider} average`
      ).toBeLessThanOrEqual(PRECISION_MS)
    }
  },
  TEST_TIMEOUT
)

test(
  'the raw run backs the methodology we print about it',
  async () => {
    const runs = await fetchRuns(SCREENSHOT_API_BENCHMARK.timestamp)

    const startedAt = runs.map(run => Date.parse(run.timestamp))
    expect(runs.every(run => run.timestamp.startsWith(RUN_DAY))).toBe(true)
    const windowMs = Math.max(...startedAt) - Math.min(...startedAt)
    expect(windowMs).toBeGreaterThanOrEqual(RUN_WINDOW_MS.min)
    expect(windowMs).toBeLessThanOrEqual(RUN_WINDOW_MS.max)

    const apiflashFramer = samplesOf(
      runs,
      'apiflash',
      'https://www.framer.com'
    ).map(sample => sample.coldDuration)
    expect(apiflashFramer).toHaveLength(EXPECTED_RUNS)
    expect(Math.min(...apiflashFramer)).toBeGreaterThanOrEqual(
      APIFLASH_FRAMER_MS.min
    )
    expect(Math.max(...apiflashFramer)).toBeLessThanOrEqual(
      APIFLASH_FRAMER_MS.max
    )

    const providersWithCachedTime = new Set(
      runs.flatMap(run =>
        Object.entries(run.results)
          .filter(([, { perUrl }]) =>
            perUrl.some(sample => sample.cachedDuration !== null)
          )
          .map(([provider]) => provider)
      )
    )
    expect(providersWithCachedTime.size).toBe(PROVIDERS_WITH_CACHED_TIME)
  },
  TEST_TIMEOUT
)
