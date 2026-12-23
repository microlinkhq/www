import React from 'react'
import { theme, layout } from 'theme'
import { AlternativeDemoHero } from 'components/patterns/ProductStory/alternative-demo-hero'
import {
  HeroLiveDemo,
  HeroTerminal
} from 'components/patterns/ProductStory/alternative-hero-demo'
import Box from 'components/elements/Box'
import Text from 'components/elements/Text'
import { FREE_PLAN_REQUESTS_PER_DAY } from 'helpers/free-tier'
import {
  MICROLINK_OFFER,
  COMPETITOR_OFFER,
  MICROLINK_CURL,
  UNAVATAR_SCREENSHOT_URL,
  UNAVATAR_SCREENSHOT_LABEL,
  UNAVATAR_SCREENSHOT_FLAGS
} from './shared'

export const Hero = () => (
  <AlternativeDemoHero
    slug='url2png'
    competitor='URL2PNG'
    headline={<>for screenshots, PDF, and&nbsp;metadata</>}
    caption={
      <>
        Microlink gives you {MICROLINK_OFFER} against URL2PNG’s{' '}
        {COMPETITOR_OFFER}, plus PDFs, metadata, and&nbsp;previews.
      </>
    }
    secondaryHref='/screenshot'
    secondaryLabel='Explore the Screenshot API'
  >
    <HeroTerminal
      label='Microlink'
      command={MICROLINK_CURL}
      note={
        <>
          One response: metadata, a screenshot URL, and a PDF URL, all
          CDN&#8209;hosted.
        </>
      }
      maxWidth='960px'
      pt={[4, 4, 5, 5]}
    />

    <Box
      css={theme({
        pt: [3, 3, 4, 4],
        width: '100%',
        maxWidth: layout.large
      })}
    >
      <Text
        css={theme({
          fontSize: [1, 1, 2, 2],
          color: 'black',
          lineHeight: 2,
          textAlign: 'center',
          maxWidth: '42em',
          mx: 'auto'
        })}
      >
        URL2PNG asks you to email them to create an account and does not offer a
        free trial. Microlink lets you test the screenshot API immediately with
        a free API key and <b>{FREE_PLAN_REQUESTS_PER_DAY}&nbsp;requests/day</b>
        , renews daily, no credit&nbsp;card.
      </Text>

      <HeroLiveDemo
        intro={
          <>
            Quick test on the <b>unavatar.io</b> homepage: click the URL below
            to generate the&nbsp;screenshot.
          </>
        }
        href={UNAVATAR_SCREENSHOT_URL}
        ariaLabel={`${UNAVATAR_SCREENSHOT_URL}. Generate a live screenshot of unavatar.io with the Microlink API (opens in a new tab)`}
      >
        <Box
          as='span'
          css={theme({ display: ['inline', 'none', 'none', 'none'] })}
        >
          Open the screenshot URL
        </Box>
        <Box
          as='span'
          css={theme({ display: ['none', 'inline', 'inline', 'inline'] })}
        >
          {UNAVATAR_SCREENSHOT_LABEL}
          {UNAVATAR_SCREENSHOT_FLAGS}
        </Box>
      </HeroLiveDemo>
    </Box>
  </AlternativeDemoHero>
)
