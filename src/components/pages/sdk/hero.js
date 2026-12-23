import React from 'react'
import { Globe, Package, LockOpen, Zap } from 'lucide-react'

import Box from 'components/elements/Box'
import { Button } from 'components/elements/Button/Button'
import Flex from 'components/elements/Flex'
import Heading from 'components/elements/Heading'
import LineBreak from 'components/elements/LineBreak'
import { Link } from 'components/elements/Link'
import Text from 'components/elements/Text'

import Caption from 'components/patterns/Caption/Caption'

import { FeatureItem } from 'components/pages/integrations/feature-item'
import { QuickStart } from 'components/pages/integrations/quick-start'
import { Section } from 'components/pages/integrations/section'
import { INSTALL_SNIPPET, REPOSITORY_URL } from 'components/pages/sdk/shared'

import { colors, layout, theme } from 'theme'
import { FREE_PLAN_REQUESTS_PER_DAY } from 'helpers/free-tier'

const FEATURE_ICON_SIZE = 20
const FEATURE_MARK_COLORS = { bg: 'blue0', border: 'blue2' }

const featureIconProps = {
  size: FEATURE_ICON_SIZE,
  strokeWidth: 2.25,
  color: colors.blue7
}

const HERO_FEATURES = [
  {
    title: 'One import',
    description:
      'Every Microlink product behind a single createClient() factory.',
    icon: <Package {...featureIconProps} aria-hidden='true' />
  },
  {
    title: 'Runs everywhere',
    description: 'Node.js, browsers, and Deno: same code, same responses.',
    icon: <Globe {...featureIconProps} aria-hidden='true' />
  },
  {
    title: 'Batteries included',
    description:
      'HTTP, auth, retries, errors, and binary handling already solved by @microlink/mql underneath.',
    icon: <Zap {...featureIconProps} aria-hidden='true' />
  },
  {
    title: 'Free to start',
    description: `Free API key with ${FREE_PLAN_REQUESTS_PER_DAY}\u00a0requests a day and proxy, headers and ttl.`,
    icon: <LockOpen {...featureIconProps} aria-hidden='true' />
  }
]

const Hero = () => (
  <Section id='hero'>
    <Flex
      css={theme({
        flexDirection: 'column',
        alignItems: 'center',
        textAlign: 'center',
        maxWidth: layout.large,
        mx: 'auto',
        width: '100%'
      })}
    >
      <Heading variant={null} css={theme({ textAlign: 'center' })}>
        The{' '}
        <Text
          as='span'
          variant='gradient'
          css={theme({
            fontSize: 'inherit',
            fontWeight: 'inherit',
            letterSpacing: 'inherit',
            lineHeight: 'inherit'
          })}
        >
          Official SDK
        </Text>
        <LineBreak />
        for Microlink API
      </Heading>
      <Caption
        forwardedAs='p'
        css={theme({
          pt: [3, 3, 4, 4],
          maxWidth: layout.normal,
          mx: 'auto',
          textAlign: 'center'
        })}
      >
        One import gives you every <Link href='/api'>Microlink API</Link>{' '}
        product as a semantic method: screenshots, PDFs, metadata, scraping, and
        search, in Node.js, browsers, and Deno.
      </Caption>
      <Box css={theme({ pt: [3, 3, 4, 4] })}>
        <Button
          as='a'
          href={REPOSITORY_URL}
          rel='noopener noreferrer'
          target='_blank'
          data-event-location='SDK Hero'
          data-event-name='View on GitHub'
        >
          View on GitHub
        </Button>
      </Box>
      <QuickStart
        standalone
        label='Quick start'
        ariaLabel='Install the Microlink SDK'
      >
        {INSTALL_SNIPPET}
      </QuickStart>
      <Box
        as='ul'
        css={theme({
          display: 'grid',
          gridTemplateColumns: ['1fr', '1fr', '1fr 1fr', '1fr 1fr'],
          gap: [3, 3, 4, 4],
          columnGap: [3, 3, 5, 5],
          pt: [4, 4, 5, 5],
          px: 0,
          pb: 0,
          m: 0,
          listStyle: 'none',
          maxWidth: '760px',
          width: '100%',
          textAlign: 'left'
        })}
      >
        {HERO_FEATURES.map(({ title, description, icon }) => (
          <FeatureItem
            key={title}
            mark={icon}
            markColors={FEATURE_MARK_COLORS}
            title={title}
            titleAs='h2'
            titleLineHeight={1.2}
            description={description}
          />
        ))}
      </Box>
    </Flex>
  </Section>
)

export default Hero
