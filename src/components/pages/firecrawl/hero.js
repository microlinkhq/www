import React from 'react'
import { theme, layout } from 'theme'
import Caption from 'components/patterns/Caption/Caption'
import { AlternativeHeroActions } from 'components/patterns/ProductStory/alternative-hero-actions'
import { AlternativeHeroPlans } from 'components/patterns/ProductStory/alternative-hero-plans'
import BluePrintBackground from 'components/patterns/BluePrintBackground/BluePrintBackground'
import { trackEvent } from 'helpers/gtag'
import styled from 'styled-components'
import { GradientText } from 'components/patterns/ProductStory'
import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import Heading from 'components/elements/Heading'
import Text from 'components/elements/Text'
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

const HeroCodeLink = styled('a')`
  ${theme({
    color: 'link',
    fontFamily: 'mono',
    fontSize: [0, 1, 1, 1],
    whiteSpace: 'nowrap'
  })}
  text-decoration: underline;
  text-underline-offset: 2px;

  &:hover {
    text-decoration: underline;
  }
`

export const Hero = () => (
  <BluePrintBackground as='section' id='hero'>
    <Flex
      css={theme({
        flexDirection: 'column',
        alignItems: 'center',
        pt: 3,
        pb: [4, 4, 5, 5],
        px: [3, 3, 4, 4]
      })}
    >
      <Heading
        variant={null}
        css={theme({
          textAlign: 'center',
          maxWidth: '100%',
          color: 'black'
        })}
      >
        The Firecrawl <GradientText>alternative</GradientText>{' '}
        <Box
          as='br'
          css={theme({ display: ['none', 'none', 'block', 'block'] })}
        />
        for one flat price per&nbsp;request
      </Heading>

      <Caption
        forwardedAs='h2'
        css={theme({
          pt: [3, 3, 4, 4],
          maxWidth: layout.large,
          color: 'black'
        })}
      >
        Firecrawl credits multiply with the output: LLM formats add 4 per page,
        PDFs bill per&nbsp;page. Microlink returns markdown, metadata, and
        screenshots at one flat price per request, proxy&nbsp;included.
      </Caption>

      <AlternativeHeroActions
        cta='alternative-firecrawl:hero'
        secondaryHref='/markdown'
        secondaryLabel='Explore the Markdown API'
        onClick={() =>
          trackEvent('alternative cta', { competitor: 'firecrawl' })}
      />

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

      <Text
        css={theme({
          pt: [3, 3, 4, 4],
          fontSize: 1,
          color: 'black',
          textAlign: 'center'
        })}
      >
        Try that one request right now on <b>firecrawl.dev</b>&nbsp;itself:
      </Text>
      <Text
        css={theme({
          pt: 2,
          fontSize: 1,
          lineHeight: 2,
          textAlign: 'center',
          maxWidth: layout.large,
          mx: 'auto'
        })}
      >
        <HeroCodeLink
          href={LIVE_MARKDOWN_URL}
          target='_blank'
          rel='noopener noreferrer'
          aria-label={`${LIVE_MARKDOWN_URL}. Convert firecrawl.dev to Markdown with the Microlink API (opens in a new tab)`}
        >
          {LIVE_MARKDOWN_ORIGIN}/
          <Box
            as='span'
            css={theme({ display: ['none', 'inline', 'inline', 'inline'] })}
          >
            {LIVE_MARKDOWN_SUBDOMAIN}
          </Box>
          {LIVE_MARKDOWN_DOMAIN}
        </HeroCodeLink>
      </Text>
    </Flex>
  </BluePrintBackground>
)
