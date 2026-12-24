import React, { useState } from 'react'

import Box from 'components/elements/Box'
import { Link } from 'components/elements/Link'
import PricePicker from 'components/elements/PricePicker'
import Text from 'components/elements/Text'
import Checkout from 'components/patterns/Checkout'
import { useCurrencyContext } from 'components/hook/use-currency'
import { FREE_PLAN_REQUESTS_PER_DAY } from 'helpers/free-tier'
import {
  FREE_PLAN_REQUEST_TIMEOUT_SECONDS,
  PRO_PLAN_REQUEST_TIMEOUT_SECONDS
} from 'helpers/plan-timeouts'
import { pricePerThousand } from 'helpers/pro-plans'
import { theme } from 'theme'

import {
  CURRENCIES,
  FeaturedPricingCard,
  PlanCheck,
  PlanCheckList,
  PlanName,
  PlanTagline,
  PriceTag,
  planCardId
} from './shared'

export const PAID_PLAN_CARD_ID = 'paid'

const PaidPlanCard = ({ plans, nameAs }) => {
  const [currency] = useCurrencyContext()
  const [selectedId, setSelectedId] = useState()
  const plan = plans.find(({ id }) => id === selectedId) ?? plans[0]

  return (
    <FeaturedPricingCard id={planCardId(PAID_PLAN_CARD_ID)}>
      <PlanName as={nameAs}>{plan.name}</PlanName>
      <PlanTagline>For production workloads.</PlanTagline>
      <Box css={theme({ pt: [3, 3, 4, 4] })}>
        <PriceTag prices={plan.monthlyPrice} highlight />
        <Text
          css={theme({
            pt: 2,
            fontSize: 0,
            color: 'pink7',
            fontWeight: 'bold',
            fontVariantNumeric: 'tabular-nums'
          })}
        >
          {CURRENCIES[currency].symbol}
          {pricePerThousand(plan, currency)} per 1,000 requests
        </Text>
      </Box>
      <Box css={theme({ pt: [3, 3, 4, 4] })}>
        <PricePicker
          plans={plans}
          value={plan}
          onChange={({ id }) => setSelectedId(id)}
        />
      </Box>
      <PlanCheckList css={theme({ pt: [3, 3, 4, 4] })}>
        <PlanCheck>Everything in Free</PlanCheck>
        <PlanCheck>
          No daily cap, the free key stops at {FREE_PLAN_REQUESTS_PER_DAY} a day
        </PlanCheck>
        <PlanCheck>
          <Link href='/features/proxy'>Automatic proxy resolution</Link>
        </PlanCheck>
        <PlanCheck>
          <Link href='/features/ttl'>Configurable TTL</Link>
        </PlanCheck>
        <PlanCheck>
          <Link href='/features/headers'>Custom HTTP headers</Link>
        </PlanCheck>
        <PlanCheck>
          <Link href='/docs/api/parameters/cacheKey'>Custom cache key</Link>
        </PlanCheck>
        <PlanCheck>
          {PRO_PLAN_REQUEST_TIMEOUT_SECONDS} second requests, not{' '}
          {FREE_PLAN_REQUEST_TIMEOUT_SECONDS}
        </PlanCheck>
        <PlanCheck>Priority email support</PlanCheck>
      </PlanCheckList>
      <Box css={theme({ pt: [4, 4, 5, 5], mt: 'auto' })}>
        <Checkout
          variant='featured'
          requests={plan.reqsPerMonthTotal}
          aria-label={`Buy ${plan.name}`}
          css={theme({ width: '100%' })}
        />
        <Text
          css={theme({
            pt: 2,
            fontSize: 0,
            color: 'black70',
            textAlign: 'center'
          })}
        >
          Cancel anytime · No setup fees
        </Text>
      </Box>
    </FeaturedPricingCard>
  )
}

export default PaidPlanCard
