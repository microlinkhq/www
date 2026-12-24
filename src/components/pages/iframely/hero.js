import React from 'react'
import { LinkPreviewAlternativeHero } from 'components/pages/link-preview/alternative-hero'
import { COMPETITOR_PRICE, IFRAMELY_VOLUME, PLAN, PLAN_PRICE } from './shared'

export const Hero = () => (
  <LinkPreviewAlternativeHero
    slug='iframely'
    competitor='Iframely'
    headline={'for pricing by the\u00a0request'}
    caption={
      <>
        {`Iframely Business is $${COMPETITOR_PRICE}/month for ${IFRAMELY_VOLUME} hits. Microlink ${PLAN.name} is ${PLAN_PRICE}/month for ${PLAN.reqsPerMonth} requests, and adds screenshots, PDF, and a built-in proxy on the same quota`}
        , with no per-second rate limit on paid&nbsp;plans.
      </>
    }
    secondaryHref='/embed'
    secondaryLabel='Explore the Embed API'
  />
)
