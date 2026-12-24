import React, { useState } from 'react'

import Box from 'components/elements/Box'
import { Link } from 'components/elements/Link'
import PricePicker from 'components/elements/PricePicker'
import Text from 'components/elements/Text'
import Checkout from 'components/patterns/Checkout'
import { useCurrencyContext } from 'components/hook/use-currency'
import {
  FREE_PLAN_CONCURRENT_REQUESTS,
  FREE_PLAN_REQUESTS_PER_DAY
} from 'helpers/free-tier'
import {
  FREE_PLAN_FUNCTION_TIMEOUT_SECONDS,
  FREE_PLAN_REQUEST_TIMEOUT_SECONDS,
  PRO_PLAN_FUNCTION_TIMEOUT_SECONDS,
  PRO_PLAN_REQUEST_TIMEOUT_SECONDS
} from 'helpers/plan-timeouts'
import { UPTIME_SLA, pricePerThousand } from 'helpers/pro-plans'
import { theme } from 'theme'

import {
  CURRENCIES,
  FeaturedPricingCard,
  PlanCheck,
  PlanCheckList,
  PlanListLead,
  PlanName,
  PlanTagline,
  PriceTag,
  planCardId
} from './shared'

const PaidPlanCard = ({ plans, nameAs }) => {
  const [currency] = useCurrencyContext()
  const [selectedId, setSelectedId] = useState()
  const plan = plans.find(({ id }) => id === selectedId) ?? plans[0]

  return (
    <FeaturedPricingCard id={planCardId('paid')}>
      <PlanName as={nameAs}>{plan.name}</PlanName>
      <PlanTagline>
        All the requests and infrastructure you need to ship your agents to
        production.
      </PlanTagline>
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
      <PlanListLead>Everything in Free, plus:</PlanListLead>
      <PlanCheckList>
        <PlanCheck>
          A monthly volume, no {FREE_PLAN_REQUESTS_PER_DAY} a day cap
        </PlanCheck>
        <PlanCheck>
          Unlimited concurrency, not {FREE_PLAN_CONCURRENT_REQUESTS}
        </PlanCheck>
        <PlanCheck>
          {PRO_PLAN_REQUEST_TIMEOUT_SECONDS} second requests, not{' '}
          {FREE_PLAN_REQUEST_TIMEOUT_SECONDS}
        </PlanCheck>
        <PlanCheck>
          <Link href='/docs/api/parameters/function'>
            {PRO_PLAN_FUNCTION_TIMEOUT_SECONDS} second functions
          </Link>
          , not {FREE_PLAN_FUNCTION_TIMEOUT_SECONDS}
        </PlanCheck>
        <PlanCheck>{UPTIME_SLA}% uptime SLA</PlanCheck>
        <PlanCheck>Priority email support</PlanCheck>
      </PlanCheckList>
      <Box css={theme({ pt: [4, 4, 5, 5], mt: 'auto' })}>
        <Checkout
          variant='featured'
          requests={plan.reqsPerMonthTotal}
          css={theme({ width: '100%' })}
        >
          Get {plan.name}
        </Checkout>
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
