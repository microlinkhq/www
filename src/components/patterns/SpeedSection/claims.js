const PERCENT = 100
const NBSP = '\u00a0'

export const hostnameOf = url => new URL(url).hostname.replace(/^www\./, '')

export const breakableName = name => name.replaceAll(NBSP, ' ')

export const formatDuration = ms =>
  `${Math.round(ms).toLocaleString('en-US')}${NBSP}ms`

const ORDINAL = new Intl.PluralRules('en-US', { type: 'ordinal' })
const ORDINAL_SUFFIX = { one: 'st', two: 'nd', few: 'rd', other: 'th' }

export const ordinal = n => `${n}${ORDINAL_SUFFIX[ORDINAL.select(n)]}`

export const displayedTotal = runs =>
  runs.reduce((total, { coldDuration }) => total + Math.round(coldDuration), 0)

export const percentSlower = (competitorMs, microlinkMs) =>
  Math.round(((competitorMs - microlinkMs) / microlinkMs) * PERCENT)

export const percentDifference = (ms, baselineMs) => {
  if (!(baselineMs > 0)) return null
  const percent = Math.round(((ms - baselineMs) / baselineMs) * PERCENT)
  return percent > 0 ? `+${percent}%` : `${percent}%`
}

export const isMeasured = ms => Number.isFinite(ms) && ms > 0

export const microlinkDelta = (times, services) => {
  const index = services.indexOf('microlink')
  if (index === -1 || !isMeasured(times[index])) return null
  const others = times.filter((ms, i) => i !== index && isMeasured(ms))
  if (others.length === 0) return null
  return percentDifference(times[index], Math.min(...others))
}

export const speedRatio = (competitorMs, microlinkMs) =>
  (competitorMs / microlinkMs).toFixed(1)

export const relativeSpeed = (competitorMs, microlinkMs) =>
  competitorMs >= microlinkMs
    ? `${speedRatio(competitorMs, microlinkMs)}×${NBSP}slower`
    : `${speedRatio(microlinkMs, competitorMs)}×${NBSP}faster`

const MONTH_YEAR = new Intl.DateTimeFormat('en-US', {
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC'
})

const benchmarkMonth = timestamp =>
  MONTH_YEAR.format(new Date(`${timestamp.slice(0, 7)}-01`))

const widestGap = (microlinkRuns, competitorRuns) => {
  const gaps = microlinkRuns
    .map(({ url, coldDuration }) => {
      const competitor = competitorRuns.find(run => run.url === url)
      if (!competitor) return null
      const competitorMs = competitor.coldDuration
      return {
        host: hostnameOf(url),
        microlink: formatDuration(coldDuration),
        competitor: formatDuration(competitorMs),
        value: competitorMs / coldDuration,
        ratio: speedRatio(competitorMs, coldDuration)
      }
    })
    .filter(Boolean)
  if (gaps.length === 0) {
    return { host: '', microlink: '', competitor: '', value: 0, ratio: '0.0' }
  }
  return gaps.reduce((widest, run) => (run.value > widest.value ? run : widest))
}

export const percentFaster = (competitorMs, microlinkMs) =>
  Math.round(((competitorMs - microlinkMs) / competitorMs) * PERCENT)

const competitorClaim = ({ name, summary }, microlinkMs) => ({
  name,
  average: formatDuration(summary.avgColdDuration),
  ratio: speedRatio(summary.avgColdDuration, microlinkMs),
  percentFaster: percentFaster(summary.avgColdDuration, microlinkMs)
})

export const fieldClaims = benchmark => {
  const { microlink, ...rest } = benchmark.results
  const microlinkMs = microlink.summary.avgColdDuration
  const byAverage = Object.values(rest).sort(
    (a, b) => a.summary.avgColdDuration - b.summary.avgColdDuration
  )
  return {
    run: benchmarkMonth(benchmark.timestamp),
    urls: microlink.perUrl.length,
    competitors: byAverage.length,
    microlinkAverage: formatDuration(microlinkMs),
    runnerUp: competitorClaim(byAverage[0], microlinkMs),
    slowest: competitorClaim(byAverage[byAverage.length - 1], microlinkMs)
  }
}

const meanColdDuration = runs =>
  runs.reduce((total, { coldDuration }) => total + coldDuration, 0) /
  runs.length

export const averageWithoutUrl = (benchmark, providerKey, url) => {
  const provider = benchmark.results[providerKey]
  const averageMs = meanColdDuration(
    provider.perUrl.filter(run => run.url !== url)
  )
  const fasterNames = Object.entries(benchmark.results)
    .filter(([key]) => key !== providerKey)
    .filter(([, { summary }]) => summary.avgColdDuration < averageMs)
    .sort(
      ([, a], [, b]) => a.summary.avgColdDuration - b.summary.avgColdDuration
    )
    .map(([, { name }]) => name)
  return {
    host: hostnameOf(url),
    average: formatDuration(provider.summary.avgColdDuration),
    averageWithout: formatDuration(averageMs),
    rank: fasterNames.length + 1,
    fasterNames
  }
}

export const benchmarkClaims = (benchmark, competitorKey) => {
  const microlink = benchmark.results.microlink
  const competitor = benchmark.results[competitorKey]
  const microlinkMs = microlink.summary.avgColdDuration
  const competitorMs = competitor.summary.avgColdDuration
  const { value, ...gap } = widestGap(microlink.perUrl, competitor.perUrl)
  return {
    run: benchmarkMonth(benchmark.timestamp),
    urls: microlink.perUrl.length,
    microlinkAverage: formatDuration(microlinkMs),
    competitorAverage: formatDuration(competitorMs),
    averageRatio: speedRatio(competitorMs, microlinkMs),
    percentSlower: percentSlower(competitorMs, microlinkMs),
    widestGap: gap
  }
}
