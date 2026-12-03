import React from 'react'
import { Link } from 'components/elements/Link'
import { Table, Tbody, Td, Th, Thead, Tr } from 'components/markdown/Table'
import {
  formatCheckedAt,
  formatPrice
} from 'components/patterns/ProductStory/price-comparison'
import { formatNumber } from 'helpers/format-number'

const THOUSAND = 1000
const CENTS = 100
const DEFAULT_CURRENCY = 'USD'

const currencyOf = plan => plan.currency || DEFAULT_CURRENCY

const pricePerUnit = plan => plan.price / plan.quota

const isDefaultCurrency = plan => currencyOf(plan) === DEFAULT_CURRENCY

export const priceRows = plans => {
  const entries = Object.entries(plans)
  const byPricePerUnit = [
    ...entries
      .filter(([, plan]) => isDefaultCurrency(plan))
      .sort(([, a], [, b]) => pricePerUnit(a) - pricePerUnit(b)),
    ...entries.filter(([, plan]) => !isDefaultCurrency(plan))
  ]
  return byPricePerUnit.map(([key, plan]) => ({
    key,
    plan,
    perThousand: formatPrice(
      Math.round((plan.price * THOUSAND * CENTS) / plan.quota) / CENTS,
      plan.currency,
      { cents: true }
    )
  }))
}

export const competitorPriceRange = (competitorPlans, microlinkPlan) => {
  const prices = Object.values(competitorPlans)
    .filter(isDefaultCurrency)
    .map(plan => plan.price)
  return {
    min: formatPrice(Math.min(...prices)),
    max: formatPrice(Math.max(...prices)),
    microlink: formatPrice(microlinkPlan.price)
  }
}

export const oldestCheck = competitorPlans =>
  formatCheckedAt(
    Object.values(competitorPlans)
      .map(plan => plan.checkedAt)
      .sort()[0]
  )

export const PriceTable = ({ rows }) => (
  <Table>
    <Thead>
      <Tr>
        <Th>Plan</Th>
        <Th>Price per month</Th>
        <Th>Per 1,000</Th>
      </Tr>
    </Thead>
    <Tbody>
      {rows.map(({ key, plan, perThousand }) => (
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
