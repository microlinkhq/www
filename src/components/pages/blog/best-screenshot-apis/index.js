import React from 'react'
import { Link } from 'components/elements/Link'
import { Table, Tbody, Td, Th, Thead, Tr } from 'components/markdown/Table'
import { PRICE_COMPARISON as APIFLASH } from 'components/pages/apiflash/shared'
import { PRICE_COMPARISON as SCREENSHOTAPI } from 'components/pages/screenshotapi/shared'
import { PRICE_COMPARISON as SCREENSHOTMACHINE } from 'components/pages/screenshotmachine/shared'
import { PRICE_COMPARISON as SCREENSHOTONE } from 'components/pages/screenshotone/shared'
import { PRICE_COMPARISON as URLBOX } from 'components/pages/urlbox/shared'
import {
  PriceTable as PriceTableOf,
  competitorPriceRange,
  oldestCheck,
  priceRows
} from 'components/pages/blog/price-table'
import {
  fieldClaims,
  formatDuration
} from 'components/patterns/SpeedSection/claims'
import { SCREENSHOT_API_BENCHMARK } from 'components/patterns/SpeedSection/screenshot-api-benchmark'
import { PLANS as MICROLINK_PLANS, planForVolume } from 'helpers/pro-plans'
import { hostnameOf } from 'helpers/extract-domain'

const COMPETITOR_PLANS = {
  apiflash: { ...APIFLASH.competitor, href: '/alternative/apiflash' },
  screenshotapi: {
    ...SCREENSHOTAPI.competitor,
    href: '/alternative/screenshotapi'
  },
  screenshotmachine: {
    ...SCREENSHOTMACHINE.competitor,
    currency: SCREENSHOTMACHINE.currency,
    href: '/alternative/screenshotmachine'
  },
  screenshotone: {
    ...SCREENSHOTONE.competitor,
    href: '/alternative/screenshotone'
  },
  urlbox: { ...URLBOX.competitor, href: '/alternative/urlbox' }
}

const ENTRY_COMPARED_PLAN = planForVolume(
  Math.min(...Object.values(COMPETITOR_PLANS).map(({ quota }) => quota))
)

const comparedMicrolinkPlans = MICROLINK_PLANS.filter(plan =>
  Object.values(COMPETITOR_PLANS).some(
    ({ quota }) => planForVolume(quota) === plan
  )
)

const microlinkRow = ({ name, monthlyPrice, reqsPerMonthTotal }) => ({
  name: `Microlink ${name}`,
  price: monthlyPrice.USD,
  quota: reqsPerMonthTotal,
  unit: 'requests',
  href: '/screenshot'
})

const PRICED_PLANS = {
  ...Object.fromEntries(
    comparedMicrolinkPlans.map(plan => [
      `microlink-${plan.id}`,
      microlinkRow(plan)
    ])
  ),
  ...COMPETITOR_PLANS
}

const hrefOf = key => COMPETITOR_PLANS[key]?.href ?? '/screenshot'

const { results, testUrls } = SCREENSHOT_API_BENCHMARK

export const median = values => {
  const sorted = [...values].sort((a, b) => a - b)
  const middle = Math.floor(sorted.length / 2)
  return sorted.length % 2
    ? sorted[middle]
    : (sorted[middle - 1] + sorted[middle]) / 2
}

export const SPEED_ROWS = Object.entries(results)
  .map(([key, { name, summary, perUrl }]) => ({
    key,
    name,
    average: summary.avgColdDuration,
    median: median(perUrl.map(run => run.coldDuration))
  }))
  .sort((a, b) => a.average - b.average)

const BY_MEDIAN = [...SPEED_ROWS].sort((a, b) => a.median - b.median)

export const MEDIAN_RUNNER_UP = BY_MEDIAN.find(
  ({ key }) => key !== 'microlink'
).name

const fastestOn = url =>
  Object.values(results)
    .map(({ name, perUrl }) => ({
      name,
      ms: perUrl.find(run => run.url === url).coldDuration
    }))
    .reduce((fastest, run) => (run.ms < fastest.ms ? run : fastest)).name

const WINNERS = testUrls.map(({ url }) => ({
  host: hostnameOf(url),
  name: fastestOn(url)
}))

export const FIELD = fieldClaims(SCREENSHOT_API_BENCHMARK)

export const APIS_TESTED = FIELD.competitors + 1

export const MICROLINK_WINS = WINNERS.filter(
  ({ name }) => name === results.microlink.name
).length

const LIST_FORMAT = new Intl.ListFormat('en-US', { type: 'conjunction' })

export const otherWinnersText = (winners, microlinkName) => {
  const hostsByWinner = new Map()
  for (const { host, name } of winners) {
    if (name === microlinkName) continue
    const hosts = hostsByWinner.get(name)
    if (hosts) hosts.push(host)
    else hostsByWinner.set(name, [host])
  }
  return LIST_FORMAT.format(
    [...hostsByWinner].map(
      ([name, hosts]) => `${name} on ${LIST_FORMAT.format(hosts)}`
    )
  )
}

export const COMPARED_PLAN_NAMES = LIST_FORMAT.format(
  comparedMicrolinkPlans.map(({ name }) => name)
)

export const OTHER_WINNERS = otherWinnersText(WINNERS, results.microlink.name)

export const PRICES_CHECKED = oldestCheck(COMPETITOR_PLANS)

export const SpeedTable = () => (
  <Table>
    <Thead>
      <Tr>
        <Th>API</Th>
        <Th>Average</Th>
        <Th>Median URL</Th>
      </Tr>
    </Thead>
    <Tbody>
      {SPEED_ROWS.map(({ key, name, average, median }) => (
        <Tr key={key}>
          <Td>
            <Link href={hrefOf(key)}>{name}</Link>
          </Td>
          <Td>{formatDuration(average)}</Td>
          <Td>{formatDuration(median)}</Td>
        </Tr>
      ))}
    </Tbody>
  </Table>
)

export const PRICE_ROWS = priceRows(PRICED_PLANS)

export const COMPETITOR_PRICE_RANGE = competitorPriceRange(
  COMPETITOR_PLANS,
  microlinkRow(ENTRY_COMPARED_PLAN)
)

export const PriceTable = () => <PriceTableOf rows={PRICE_ROWS} />
