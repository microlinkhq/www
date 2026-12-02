import React from 'react'
import { Link } from 'components/elements/Link'
import { Table, Tbody, Td, Th, Thead, Tr } from 'components/markdown/Table'
import { PRICE_COMPARISON as APIFLASH } from 'components/pages/apiflash/shared'
import { PRICE_COMPARISON as SCREENSHOTAPI } from 'components/pages/screenshotapi/shared'
import { PRICE_COMPARISON as SCREENSHOTMACHINE } from 'components/pages/screenshotmachine/shared'
import { PRICE_COMPARISON as SCREENSHOTONE } from 'components/pages/screenshotone/shared'
import { PRICE_COMPARISON as URLBOX } from 'components/pages/urlbox/shared'
import {
  formatCheckedAt,
  formatPrice
} from 'components/patterns/ProductStory/price-comparison'
import {
  fieldClaims,
  formatDuration,
  hostnameOf
} from 'components/patterns/SpeedSection/claims'
import { SCREENSHOT_API_BENCHMARK } from 'components/patterns/SpeedSection/screenshot-api-benchmark'
import { formatNumber } from 'helpers/format-number'
import { DEFAULT_PLAN } from 'helpers/pro-plans'

const THOUSAND = 1000
const CENTS = 100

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

const PLANS = {
  microlink: {
    name: 'Microlink Pro',
    price: DEFAULT_PLAN.monthlyPrice.USD,
    quota: DEFAULT_PLAN.reqsPerMonthTotal,
    unit: 'requests',
    href: '/screenshot'
  },
  ...COMPETITOR_PLANS
}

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

const oldestCheck = Object.values(COMPETITOR_PLANS)
  .map(plan => plan.checkedAt)
  .sort()[0]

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

export const OTHER_WINNERS = otherWinnersText(WINNERS, results.microlink.name)

export const PRICES_CHECKED = formatCheckedAt(oldestCheck)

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
            <Link href={PLANS[key].href}>{name}</Link>
          </Td>
          <Td>{formatDuration(average)}</Td>
          <Td>{formatDuration(median)}</Td>
        </Tr>
      ))}
    </Tbody>
  </Table>
)

const DEFAULT_CURRENCY = 'USD'

const currencyOf = plan => plan.currency || DEFAULT_CURRENCY

const pricePerUnit = plan => plan.price / plan.quota

const IN_DEFAULT_CURRENCY = Object.entries(PLANS).filter(
  ([, plan]) => currencyOf(plan) === DEFAULT_CURRENCY
)

const BY_PRICE_PER_UNIT = [
  ...IN_DEFAULT_CURRENCY.sort(
    ([, a], [, b]) => pricePerUnit(a) - pricePerUnit(b)
  ),
  ...Object.entries(PLANS).filter(
    ([, plan]) => currencyOf(plan) !== DEFAULT_CURRENCY
  )
]

export const PRICE_ROWS = BY_PRICE_PER_UNIT.map(([key, plan]) => ({
  key,
  plan,
  perThousand: formatPrice(
    Math.round((plan.price * THOUSAND * CENTS) / plan.quota) / CENTS,
    plan.currency,
    { cents: true }
  )
}))

const competitorPrices = Object.values(COMPETITOR_PLANS)
  .filter(plan => currencyOf(plan) === DEFAULT_CURRENCY)
  .map(plan => plan.price)

export const COMPETITOR_PRICE_RANGE = {
  min: formatPrice(Math.min(...competitorPrices)),
  max: formatPrice(Math.max(...competitorPrices)),
  microlink: formatPrice(PLANS.microlink.price)
}

export const PriceTable = () => (
  <Table>
    <Thead>
      <Tr>
        <Th>Plan</Th>
        <Th>Price per month</Th>
        <Th>Per 1,000</Th>
      </Tr>
    </Thead>
    <Tbody>
      {PRICE_ROWS.map(({ key, plan, perThousand }) => (
        <Tr key={key}>
          <Td>
            <Link href={plan.href}>{plan.name}</Link>
          </Td>
          <Td>
            {formatPrice(plan.price, plan.currency)} for{' '}
            {formatNumber(plan.quota)} {plan.unit}
          </Td>
          <Td>{perThousand}</Td>
        </Tr>
      ))}
    </Tbody>
  </Table>
)
