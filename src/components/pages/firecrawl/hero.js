import React from 'react'
import { theme } from 'theme'
import { AlternativeDemoHero } from 'components/patterns/ProductStory/alternative-demo-hero'
import { HeroLiveDemo } from 'components/patterns/ProductStory/alternative-hero-demo'
import { AlternativeHeroPlans } from 'components/patterns/ProductStory/alternative-hero-plans'
import Box from 'components/elements/Box'
import {
  FIRECRAWL_CARD_FACTS,
  FIRECRAWL_CARD_FOOTNOTE,
  LIVE_MARKDOWN_URL,
  LIVE_MARKDOWN_ORIGIN,
  LIVE_MARKDOWN_SUBDOMAIN,
  LIVE_MARKDOWN_DOMAIN,
  MICROLINK_CARD_FACTS,
  MICROLINK_CARD_FOOTNOTE
} from './shared'

export const Hero = () => (
  <AlternativeDemoHero
    slug='firecrawl'
    competitor='Firecrawl'
    headline={<>for one flat price per&nbsp;request</>}
    caption={
      <>
        Firecrawl credits multiply with the output: LLM formats add 4 per page,
        PDFs bill per&nbsp;page. Microlink returns markdown, metadata, and
        screenshots at one flat price per request, proxy&nbsp;included.
      </>
    }
    secondaryHref='/markdown'
    secondaryLabel='Explore the Markdown API'
  >
    <AlternativeHeroPlans
      microlink={{
        facts: MICROLINK_CARD_FACTS,
        footnote: MICROLINK_CARD_FOOTNOTE
      }}
      competitor={{
        name: 'Firecrawl',
        amount: '1+',
        facts: FIRECRAWL_CARD_FACTS,
        footnote: FIRECRAWL_CARD_FOOTNOTE
      }}
    />

    <HeroLiveDemo
      intro={
        <>
          Try that one request right now on <b>firecrawl.dev</b>&nbsp;itself:
        </>
      }
      href={LIVE_MARKDOWN_URL}
      ariaLabel={`${LIVE_MARKDOWN_URL}. Convert firecrawl.dev to Markdown with the Microlink API (opens in a new tab)`}
    >
      {LIVE_MARKDOWN_ORIGIN}/
      <Box
        as='span'
        css={theme({ display: ['none', 'inline', 'inline', 'inline'] })}
      >
        {LIVE_MARKDOWN_SUBDOMAIN}
      </Box>
      {LIVE_MARKDOWN_DOMAIN}
    </HeroLiveDemo>
  </AlternativeDemoHero>
)
