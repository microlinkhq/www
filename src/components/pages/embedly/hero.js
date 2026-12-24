import React from 'react'
import { LinkPreviewAlternativeHero } from 'components/pages/link-preview/alternative-hero'
import {
  COMPETITOR_PRICE,
  DISPLAY_VOLUME_LABEL,
  EMBEDLY_VOLUME,
  EXTRACT_VOLUME_LABEL,
  PLAN,
  PLAN_PRICE
} from './shared'

export const Hero = () => (
  <LinkPreviewAlternativeHero
    slug='embedly'
    competitor='Embedly'
    headline={'for one shared request\u00a0quota'}
    caption={
      <>
        Embedly charges ${COMPETITOR_PRICE}/month for {EMBEDLY_VOLUME} Embed
        URLs, with {EXTRACT_VOLUME_LABEL} Extract URLs and{' '}
        {DISPLAY_VOLUME_LABEL} Display images bundled. Microlink {PLAN.name} is{' '}
        {PLAN_PRICE}/month for {PLAN.reqsPerMonth} requests, shared across
        every&nbsp;endpoint.
      </>
    }
    secondaryHref='/embed'
    secondaryLabel='Explore the Embed API'
  />
)
