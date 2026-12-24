import React from 'react'

import Flex from 'components/elements/Flex'
import { Link } from 'components/elements/Link'
import Text from 'components/elements/Text'
import { FREE_PLAN_REQUESTS_PER_DAY } from 'helpers/free-tier'
import {
  FREE_PLAN_REQUEST_TIMEOUT_SECONDS,
  PRO_PLAN_REQUEST_TIMEOUT_SECONDS
} from 'helpers/plan-timeouts'
import { theme } from 'theme'

import { PlanCheck, PlanCheckList } from './shared'

const PaidPlanIncludes = () => (
  <Flex
    css={theme({
      flexDirection: 'column',
      alignItems: 'center',
      width: '100%',
      pt: 4
    })}
  >
    <Text css={theme({ fontWeight: 'bold', color: 'black' })}>
      Every paid plan includes
    </Text>
    <PlanCheckList
      css={theme({
        display: 'flex',
        flexDirection: ['column', 'row', 'row', 'row'],
        flexWrap: 'wrap',
        justifyContent: 'center',
        columnGap: 4,
        maxWidth: '960px'
      })}
    >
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
    <Text css={theme({ pt: 3, fontSize: 0, color: 'black70' })}>
      Cancel anytime · No setup fees
    </Text>
  </Flex>
)

export default PaidPlanIncludes
