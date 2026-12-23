import React from 'react'
import { LinkPreviewAlternativeHero } from 'components/pages/link-preview/alternative-hero'
import { MICROLINK_PLAN } from 'components/patterns/ProductStory'
import {
  COMPETITOR_PRICE,
  EMBEDLY_VOLUME,
  EXTRACT_VOLUME_LABEL,
  DISPLAY_VOLUME_LABEL,
  MICROLINK_VOLUME
} from './shared'

export const Hero = () => (
  <LinkPreviewAlternativeHero
    slug='embedly'
    competitor='Embedly'
    headline={'for a lower price per\u00a0URL'}
    caption={
      <>
        Embedly charges ${COMPETITOR_PRICE}/month for {EMBEDLY_VOLUME} Embed
        URLs, with {EXTRACT_VOLUME_LABEL} Extract URLs and{' '}
        {DISPLAY_VOLUME_LABEL} Display images bundled. Microlink gives you{' '}
        {MICROLINK_VOLUME} requests for ${MICROLINK_PLAN.price}, shared across
        every&nbsp;endpoint.
      </>
    }
    secondaryHref='/embed'
    secondaryLabel='Explore the Embed API'
  />
)
