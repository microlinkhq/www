import React from 'react'
import { theme } from 'theme'
import { AlternativeDemoHero } from 'components/patterns/ProductStory/alternative-demo-hero'
import {
  HeroLiveDemo,
  HeroTerminal
} from 'components/patterns/ProductStory/alternative-hero-demo'
import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import {
  MICROLINK_CURL,
  CLOUDFLARE_CURL,
  LIVE_SCREENSHOT_URL,
  LIVE_SCREENSHOT_HOST,
  LIVE_SCREENSHOT_QUERY,
  LIVE_SCREENSHOT_FLAG
} from './shared'

export const Hero = () => (
  <AlternativeDemoHero
    slug='cloudflare'
    competitor='Cloudflare'
    headline={<>for screenshots with no&nbsp;setup</>}
    breaksOnDesktopOnly
    caption={
      <>
        Cloudflare rents you a raw headless browser. Microlink returns the
        finished capture, cookie banners removed, country proxies&nbsp;included.
      </>
    }
    secondaryHref='/screenshot'
    secondaryLabel='Explore the Screenshot API'
  >
    <Flex
      css={theme({
        width: '100%',
        maxWidth: '960px',
        pt: [4, 4, 5, 5],
        gap: [3, 3, 4, 4],
        flexDirection: 'column'
      })}
    >
      <HeroTerminal
        label='Microlink'
        command={MICROLINK_CURL}
        note={
          <>Returns a CDN&#8209;hosted URL, cookie banners already&nbsp;gone.</>
        }
      />
      <HeroTerminal
        label='Cloudflare Browser Run'
        command={CLOUDFLARE_CURL}
        note={
          <>
            Returns raw binary. Storing, caching, and serving it is on&nbsp;you.
          </>
        }
      />
    </Flex>

    <HeroLiveDemo
      intro={
        <>
          Try it right now, even on <b>cloudflare.com</b>&nbsp;itself:
        </>
      }
      href={LIVE_SCREENSHOT_URL + '&embed=screenshot.url'}
      ariaLabel={`${LIVE_SCREENSHOT_HOST}${LIVE_SCREENSHOT_QUERY}${LIVE_SCREENSHOT_FLAG} (opens a live screenshot of cloudflare.com in a new tab)`}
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
        {LIVE_SCREENSHOT_HOST}
        {LIVE_SCREENSHOT_QUERY}
        {LIVE_SCREENSHOT_FLAG}
      </Box>
    </HeroLiveDemo>
  </AlternativeDemoHero>
)
