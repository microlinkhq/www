import React from 'react'
import { theme } from 'theme'

import {
  FeatureTable,
  Section,
  SectionHeader,
  SectionNote,
  TableScroll
} from 'components/patterns/ProductStory'
import Text from 'components/elements/Text'
import {
  CurrencyProvider,
  useCurrencyContext
} from 'components/hook/use-currency'
import { paidPlansFor } from 'components/patterns/Plans/Plans'
import { CURRENCIES } from 'components/patterns/Plans/shared'
import { formatNumber } from 'helpers/format-number'

import { COST } from './shared'

const EXAMPLE_PAGES = 50
const EXAMPLE_CHECKS = 3
const START = 1
const CENTS = 2

export const EXAMPLE_REQUESTS = START + EXAMPLE_PAGES + EXAMPLE_CHECKS
export const WEBHOOK_REQUESTS = START + EXAMPLE_PAGES

export const crawlCostOf = ({ reqsPerMonthTotal, monthlyPrice }, currency) => ({
  price: (
    (monthlyPrice[currency] * EXAMPLE_REQUESTS) /
    reqsPerMonthTotal
  ).toFixed(CENTS),
  perMonth: Math.floor(reqsPerMonthTotal / EXAMPLE_REQUESTS)
})

const NUMBER_COLUMNS = [
  'Requests a month',
  `One crawl of ${EXAMPLE_PAGES} pages`,
  'Crawls a month'
]

const NumberCell = ({ as = 'td', children, ...props }) => (
  <Text
    as={as}
    css={theme({ textAlign: 'right', fontVariantNumeric: 'tabular-nums' })}
    {...props}
  >
    {children}
  </Text>
)

const PlanRow = ({ plan }) => {
  const [currency] = useCurrencyContext()
  const { symbol } = CURRENCIES[currency]
  const { price, perMonth } = crawlCostOf(plan, currency)
  const cells = [plan.reqsPerMonth, `${symbol}${price}`, formatNumber(perMonth)]
  return (
    <tr>
      <th scope='row'>
        {plan.name}, {symbol}
        {plan.monthlyPrice[currency]}
      </th>
      {NUMBER_COLUMNS.map((column, index) => (
        <NumberCell key={column} data-label={column}>
          {cells[index]}
        </NumberCell>
      ))}
    </tr>
  )
}

export const PlanRows = () => {
  const [, region] = useCurrencyContext()
  return paidPlansFor(region).map(plan => <PlanRow key={plan.id} plan={plan} />)
}

export const Cost = () => (
  <Section id='cost'>
    <SectionHeader title={COST.title} caption={COST.caption} />
    <TableScroll>
      <FeatureTable>
        <thead>
          <tr>
            <th scope='col'>Plan</th>
            {NUMBER_COLUMNS.map(column => (
              <NumberCell key={column} as='th' scope='col'>
                {column}
              </NumberCell>
            ))}
          </tr>
        </thead>
        <tbody>
          <CurrencyProvider>
            <PlanRows />
          </CurrencyProvider>
        </tbody>
      </FeatureTable>
    </TableScroll>
    <SectionNote>
      Counted as {EXAMPLE_REQUESTS} requests: 1 to start, {EXAMPLE_PAGES} pages
      and {EXAMPLE_CHECKS} checks. With a webhook there is nothing to check, so
      it is {WEBHOOK_REQUESTS}. Pages served from the edge cache are free,
      except with depth, where every page counts. A crawl takes more when its
      pages don’t fit in one answer of about 8&nbsp;MB, or when your plan is
      busy.
    </SectionNote>
  </Section>
)
