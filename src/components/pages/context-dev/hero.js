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
  BRAND_CREDITS,
  BUNDLE_CREDITS,
  CONTEXT_DEV_CARD_FACTS,
  CONTEXT_DEV_CARD_FOOTNOTE,
  LIVE_METADATA_URL,
  LIVE_METADATA_LABEL,
  MICROLINK_CARD_FACTS,
  MICROLINK_CARD_FOOTNOTE
} from './shared'

const HeroCodeLink = styled('a')`
  ${theme({
    color: 'link',
    fontFamily: 'mono'
  })}
  text-decoration: underline;
  text-underline-offset: 2px;
  white-space: nowrap;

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
        The Context.dev <GradientText>alternative</GradientText>
        <Box
          as='span'
          css={theme({ display: ['inline', 'inline', 'inline', 'none'] })}
        >
          &nbsp;
        </Box>
        <Box
          as='br'
          css={theme({ display: ['none', 'none', 'none', 'block'] })}
        />
        for brand data in one&nbsp;request
      </Heading>

      <Caption
        forwardedAs='h2'
        css={theme({
          pt: [3, 3, 4, 4],
          maxWidth: layout.large,
          color: 'black'
        })}
      >
        Context.dev bills brand data as a separate {BRAND_CREDITS}&#8209;credit
        call on top of every scrape. Microlink returns markdown, screenshot,
        metadata, and logo in one flat&#8209;priced&nbsp;request.
      </Caption>

      <AlternativeHeroActions
        cta='alternative-context-dev:hero'
        secondaryHref='/metadata'
        secondaryLabel='Explore the Metadata API'
        onClick={() =>
          trackEvent('alternative cta', { competitor: 'context-dev' })}
      />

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

      <Text
        css={theme({
          pt: [3, 3, 4, 4],
          fontSize: 1,
          color: 'black',
          textAlign: 'center'
        })}
      >
        See the brand data for <b>context.dev</b>&nbsp;itself:
      </Text>
      <Text
        css={theme({
          pt: 2,
          fontSize: [0, 1, 1, 1],
          lineHeight: 2,
          textAlign: 'center',
          maxWidth: layout.large,
          mx: 'auto'
        })}
      >
        <HeroCodeLink
          href={LIVE_METADATA_URL}
          target='_blank'
          rel='noopener noreferrer'
          aria-label={`${LIVE_METADATA_URL}. Fetch live brand and metadata for context.dev from the Microlink API (opens in a new tab)`}
        >
          {LIVE_METADATA_LABEL}
        </HeroCodeLink>
      </Text>
    </Flex>
  </BluePrintBackground>
)
