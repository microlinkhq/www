import React from 'react'
import { LinkPreviewAlternativeHero } from 'components/pages/link-preview/alternative-hero'
import { MICROLINK_PLAN } from 'components/patterns/ProductStory'
import {
  SAME_PRICE,
  COMPETITOR_PRICE,
  MICROLINK_VOLUME,
  IFRAMELY_VOLUME
} from './shared'

export const Hero = () => (
  <LinkPreviewAlternativeHero
    slug='iframely'
    competitor='Iframely'
    headline={'for pricing by the\u00a0request'}
    caption={
      <>
        {SAME_PRICE
          ? `For the same $${COMPETITOR_PRICE}/month, Microlink gives you ${MICROLINK_VOLUME} requests against Iframely’s ${IFRAMELY_VOLUME} hits`
          : `For $${MICROLINK_PLAN.price}/month, Microlink gives you ${MICROLINK_VOLUME} requests against Iframely’s ${IFRAMELY_VOLUME} hits for $${COMPETITOR_PRICE}`}
        , with no rate limit on paid&nbsp;plans.
      </>
    }
    secondaryHref='/embed'
    secondaryLabel='Explore the Embed API'
  />
)
