import React from 'react'
import { useLocation } from '@gatsbyjs/reach-router'

import Box from 'components/elements/Box'
import { Link } from 'components/elements/Link'
import Text from 'components/elements/Text'
import { SignupLink } from 'components/patterns/SignupLink'
import { eventLocation } from 'helpers/dashboard-url'
import {
  FREE_PLAN_CONCURRENT_REQUESTS,
  FREE_PLAN_REQUESTS_PER_DAY
} from 'helpers/free-tier'
import {
  FREE_PLAN_FUNCTION_TIMEOUT_SECONDS,
  FREE_PLAN_REQUEST_TIMEOUT_SECONDS,
  FREE_PLAN_MAX_TTL_DAYS
} from 'helpers/plan-timeouts'
import { theme } from 'theme'

import {
  PlanAction,
  PlanCheck,
  PlanCheckList,
  PlanName,
  PlanTagline,
  PriceTag,
  PricingCard,
  planCardId
} from './shared'

const FreePlanSignupLink = () => {
  const { pathname } = useLocation()

  return (
    <SignupLink cta={`${eventLocation(pathname)}:free-plan`}>
      Get your free API key
    </SignupLink>
  )
}

const FreePlanCard = ({ nameAs }) => (
  <PricingCard id={planCardId('free')}>
    <PlanName as={nameAs}>Free</PlanName>
    <PlanTagline>
      <Link href='/free'>Every API</Link> to build and try with. No card needed.
    </PlanTagline>
    <Box css={theme({ pt: [3, 3, 4, 4] })}>
      <PriceTag prices={0} />
      <Text
        css={theme({
          pt: 2,
          fontSize: 0,
          color: 'black70',
          fontVariantNumeric: 'tabular-nums'
        })}
      >
        {FREE_PLAN_REQUESTS_PER_DAY} requests per day
      </Text>
    </Box>
    <PlanCheckList css={theme({ pt: [3, 3, 4, 4] })}>
      <PlanCheck>{FREE_PLAN_REQUESTS_PER_DAY} requests a day</PlanCheck>
      <PlanCheck>{FREE_PLAN_CONCURRENT_REQUESTS} requests at a time</PlanCheck>
      <PlanCheck>{FREE_PLAN_REQUEST_TIMEOUT_SECONDS} second requests</PlanCheck>
      <PlanCheck>
        <Link href='/docs/api/parameters/function'>
          {FREE_PLAN_FUNCTION_TIMEOUT_SECONDS} second functions
        </Link>
      </PlanCheck>
      <PlanCheck>
        <Link href='/docs/api/parameters/ttl'>
          Cache up to {FREE_PLAN_MAX_TTL_DAYS} days
        </Link>
      </PlanCheck>
      <PlanCheck>
        <Link href='/screenshot'>Screenshot</Link>, <Link href='/pdf'>PDF</Link>
        , <Link href='/integrations/sdk'>SDK</Link>
      </PlanCheck>
      <PlanCheck>
        <Link href='/metadata'>Metadata</Link>, <Link href='/brand'>Brand</Link>
        , <Link href='/insights'>Insights</Link>
      </PlanCheck>
      <PlanCheck>
        <Link href='/markdown'>Markdown</Link>, <Link href='/html'>HTML</Link>,{' '}
        <Link href='/text'>Text</Link>
      </PlanCheck>
      <PlanCheck>
        <Link href='/function'>Function</Link>, <Link href='/media'>Media</Link>
        , <Link href='/file-conversion'>File Conversion</Link>
      </PlanCheck>
      <PlanCheck>
        <Link href='/search'>Search</Link>, <Link href='/embed'>Embed</Link>,{' '}
        <Link href='/features/proxy'>Proxy</Link>
      </PlanCheck>
      <PlanCheck>
        <Link href='/blog/edge-cdn'>Global edge cache</Link>
      </PlanCheck>
      <PlanCheck>
        <Link href='/docs/api/parameters/adblock'>
          Adblock & cookie banners
        </Link>
      </PlanCheck>
      <PlanCheck>
        <Link href='/community'>Community support</Link>
      </PlanCheck>
    </PlanCheckList>
    <PlanAction>
      <FreePlanSignupLink />
    </PlanAction>
  </PricingCard>
)

export default FreePlanCard
