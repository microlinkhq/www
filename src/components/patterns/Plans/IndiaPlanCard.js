import React from 'react'

import Box from 'components/elements/Box'
import { Link } from 'components/elements/Link'
import Text from 'components/elements/Text'
import Checkout from 'components/patterns/Checkout'
import { FREE_PLAN_REQUESTS_PER_DAY } from 'helpers/free-tier'
import {
  FREE_PLAN_REQUEST_TIMEOUT_SECONDS,
  PRO_PLAN_REQUEST_TIMEOUT_SECONDS
} from 'helpers/plan-timeouts'
import { INDIA_PLAN } from 'helpers/pro-plans'
import { theme } from 'theme'

import {
  PlanCheck,
  PlanCheckList,
  PlanName,
  PlanTagline,
  PriceTag,
  PricingCard,
  planDisplay,
  planPanelProps
} from './shared'

export const INDIA_PLAN_TAB = 'india'

const IndiaPlanCard = ({ activePlan, nameAs, tabbed }) => (
  <PricingCard
    {...planPanelProps(INDIA_PLAN_TAB, tabbed)}
    css={theme({ display: planDisplay(activePlan, INDIA_PLAN_TAB) })}
  >
    <PlanName as={nameAs}>{INDIA_PLAN.name}</PlanName>
    <PlanTagline>For small production workloads.</PlanTagline>
    <Box css={theme({ pt: [3, 3, 4, 4] })}>
      <PriceTag prices={INDIA_PLAN.monthlyPrice} />
      <Text
        css={theme({
          pt: 2,
          fontSize: 0,
          color: 'black70',
          fontVariantNumeric: 'tabular-nums'
        })}
      >
        {INDIA_PLAN.reqsPerMonth} requests per month
      </Text>
    </Box>
    <PlanCheckList css={theme({ pt: [3, 3, 4, 4] })}>
      <PlanCheck>{INDIA_PLAN.reqsPerMonth} requests / month</PlanCheck>
      <PlanCheck>
        No daily cap, the free key stops at {FREE_PLAN_REQUESTS_PER_DAY} a day
      </PlanCheck>
      <PlanCheck>
        <Link href='/features/proxy'>Automatic proxy resolution</Link>
      </PlanCheck>
      <PlanCheck>
        {PRO_PLAN_REQUEST_TIMEOUT_SECONDS} second requests, not{' '}
        {FREE_PLAN_REQUEST_TIMEOUT_SECONDS}
      </PlanCheck>
      <PlanCheck>Everything in Free</PlanCheck>
    </PlanCheckList>
    <Box css={theme({ pt: [4, 4, 5, 5], mt: 'auto' })}>
      <Checkout
        requests={INDIA_PLAN.reqsPerMonthTotal}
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
  </PricingCard>
)

export default IndiaPlanCard
