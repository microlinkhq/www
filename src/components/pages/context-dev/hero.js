import React from 'react'
import { AlternativeDemoHero } from 'components/patterns/ProductStory/alternative-demo-hero'
import { HeroLiveDemo } from 'components/patterns/ProductStory/alternative-hero-demo'
import { AlternativeHeroPlans } from 'components/patterns/ProductStory/alternative-hero-plans'
import {
  BRAND_CREDITS,
  BUNDLE_CREDITS,
  CONTEXT_DEV_CARD_FACTS,
  CONTEXT_DEV_CARD_FOOTNOTE,
  LIVE_METADATA_URL,
  LIVE_METADATA_LABEL,
  MICROLINK_CARD_FACTS,
  MICROLINK_CARD_FOOTNOTE
} from './shared'

export const Hero = () => (
  <AlternativeDemoHero
    slug='context-dev'
    competitor='Context.dev'
    headline={<>for brand data in one&nbsp;request</>}
    breaksOnDesktopOnly
    caption={
      <>
        Context.dev bills brand data as a separate {BRAND_CREDITS}&#8209;credit
        call on top of every scrape. Microlink returns markdown, screenshot,
        metadata, and logo in one flat&#8209;priced&nbsp;request.
      </>
    }
    secondaryHref='/metadata'
    secondaryLabel='Explore the Metadata API'
  >
    <AlternativeHeroPlans
      microlink={{
        facts: MICROLINK_CARD_FACTS,
        footnote: MICROLINK_CARD_FOOTNOTE
      }}
      competitor={{
        name: 'Context.dev',
        amount: BUNDLE_CREDITS,
        facts: CONTEXT_DEV_CARD_FACTS,
        footnote: CONTEXT_DEV_CARD_FOOTNOTE
      }}
    />

    <HeroLiveDemo
      intro={
        <>
          See the brand data for <b>context.dev</b>&nbsp;itself:
        </>
      }
      href={LIVE_METADATA_URL}
      ariaLabel={`${LIVE_METADATA_URL}. Fetch live brand and metadata for context.dev from the Microlink API (opens in a new tab)`}
      textFontSize={[0, 1, 1, 1]}
      linkFontSize={null}
    >
      {LIVE_METADATA_LABEL}
    </HeroLiveDemo>
  </AlternativeDemoHero>
)
