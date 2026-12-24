import React from 'react'

import Box from 'components/elements/Box'
import Text from 'components/elements/Text'
import Checkout from 'components/patterns/Checkout'
import { useCurrencyContext } from 'components/hook/use-currency'
import { pricePerThousand } from 'helpers/pro-plans'
import { theme } from 'theme'

import {
  CURRENCIES,
  FeaturedPricingCard,
  PaidPricingCard,
  PlanName,
  PriceTag,
  planCardId
} from './shared'

const PaidPlanCard = ({ plan, nameAs, featured = false }) => {
  const [currency] = useCurrencyContext()
  const Card = featured ? FeaturedPricingCard : PaidPricingCard

  return (
    <Card id={planCardId(plan.id)}>
      <PlanName as={nameAs}>{plan.name}</PlanName>
      <Box css={theme({ pt: [3, 3, 4, 4] })}>
        <PriceTag prices={plan.monthlyPrice} highlight={featured} />
        <Text
          css={theme({
            pt: 3,
            fontWeight: 'bold',
            color: 'black',
            fontSize: [2, 2, 3, 3],
            lineHeight: 1,
            fontVariantNumeric: 'tabular-nums'
          })}
        >
          {plan.reqsPerMonth}
        </Text>
        <Text css={theme({ fontSize: [0, 0, 1, 1], color: 'black70' })}>
          requests / month
        </Text>
        <Text
          css={theme({
            pt: 1,
            fontSize: 0,
            color: 'black70',
            fontVariantNumeric: 'tabular-nums'
          })}
        >
          {CURRENCIES[currency].symbol}
          {pricePerThousand(plan, currency)} per 1,000 requests
        </Text>
      </Box>
      <Box css={theme({ pt: 4, mt: 'auto' })}>
        <Checkout
          variant={featured ? 'featured' : undefined}
          requests={plan.reqsPerMonthTotal}
          aria-label={`Buy ${plan.name}`}
          css={theme({ width: '100%' })}
        />
      </Box>
    </Card>
  )
}

export default PaidPlanCard
