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

    const unusable = Object.entries(results).flatMap(([provider, { perUrl }]) =>
      perUrl.flatMap(({ url }) =>
        samplesOf(runs, provider, url).filter(sample => !isUsable(sample))
      )
    )
    expect(unusable).toHaveLength(EXPECTED_UNUSABLE_CAPTURES)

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
