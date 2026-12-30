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
import { CURRENCIES } from 'components/patterns/Plans/shared'
import { formatNumber } from 'helpers/format-number'
import { PLANS } from 'helpers/pro-plans'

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

const COLUMNS = [
  'Plan',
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
  return (
    <tr>
      <th scope='row'>
        {plan.name}, {symbol}
        {plan.monthlyPrice[currency]}
      </th>
      <NumberCell>{plan.reqsPerMonth}</NumberCell>
      <NumberCell>
        {symbol}
        {price}
      </NumberCell>
      <NumberCell>{formatNumber(perMonth)}</NumberCell>
    </tr>
  )
}

export const Cost = () => (
  <Section id='cost'>
    <SectionHeader title={COST.title} caption={COST.caption} />
    <TableScroll>
      <FeatureTable>
        <thead>
          <tr>
            {COLUMNS.map((column, index) =>
              index === 0
                ? (
                  <th key={column} scope='col'>
                    {column}
                  </th>
                  )
                : (
                  <NumberCell key={column} as='th' scope='col'>
                    {column}
                  </NumberCell>
                  )
            )}
          </tr>
        </thead>
        <tbody>
          <CurrencyProvider>
            {PLANS.map(plan => (
              <PlanRow key={plan.id} plan={plan} />
            ))}
          </CurrencyProvider>
        </tbody>
      </FeatureTable>
    </TableScroll>
    <SectionNote>
      Counted as {EXAMPLE_REQUESTS} requests: 1 to start, {EXAMPLE_PAGES} pages
      and {EXAMPLE_CHECKS} checks. With a webhook there is nothing to check, so
      it is {WEBHOOK_REQUESTS}. Pages served from the edge cache are free. A
      crawl takes more when its pages don’t fit in one answer of about
      8&nbsp;MB, or when your plan is busy.
    </SectionNote>
  </Section>
)
