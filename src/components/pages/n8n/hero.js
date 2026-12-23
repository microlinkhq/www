import React from 'react'
import { Box as BoxIcon, Cpu, Download, LockOpen } from 'lucide-react'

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
import {
  ACCENT,
  ACCENT_CHIP,
  PACKAGE_NAME,
  REPOSITORY_URL
} from 'components/pages/n8n/shared'

import { colors, layout, theme } from 'theme'
import { FREE_PLAN_REQUESTS_PER_DAY } from 'helpers/free-tier'

const featureIconProps = {
  size: 20,
  strokeWidth: 2.25,
  color: colors[ACCENT_CHIP.icon]
}

const HERO_FEATURES = [
  {
    title: 'Nine operations',
    description:
      'Extract, Screenshot, PDF, Markdown, Text, Audio, Video, Insights and Logo, from one node.',
    icon: <BoxIcon {...featureIconProps} aria-hidden='true' />
  },
  {
    title: 'No key to start',
    description: `Credentials are optional: without one, the node calls the free endpoint. A free API key gives ${FREE_PLAN_REQUESTS_PER_DAY} requests a day with proxy, headers and ttl.`,
    icon: <LockOpen {...featureIconProps} aria-hidden='true' />
  },
  {
    title: 'Files, not links',
    description:
      'Embed plus Binary mode attaches the screenshot or the PDF itself to the item, ready for the next node.',
    icon: <Download {...featureIconProps} aria-hidden='true' />
  },
  {
    title: 'Works as an agent tool',
    description:
      'Attach it to an n8n AI Agent and the agent calls it whenever it needs to read a page.',
    icon: <Cpu {...featureIconProps} aria-hidden='true' />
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
        Read any web page
        <LineBreak />
        inside <span css={theme({ color: ACCENT })}>n8n</span>.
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
        One community node turns a URL into metadata, a screenshot, a PDF,
        Markdown, plain text, media sources, performance insights or a logo.
        Microlink runs the browser. Your workflow gets the result.
      </Caption>
      <Box css={theme({ pt: [3, 3, 4, 4] })}>
        <Button
          as='a'
          href={REPOSITORY_URL}
          rel='noopener noreferrer'
          target='_blank'
          data-event-location='n8n Hero'
          data-event-name='View on GitHub'
        >
          View on GitHub
        </Button>
      </Box>
      <QuickStart
        standalone
        label='Settings › Community Nodes › Install'
        ariaLabel='Install the Microlink node in n8n'
      >
        {PACKAGE_NAME}
      </QuickStart>
      <Text
        css={theme({
          color: 'black60',
          fontSize: [0, 0, 1, 1],
          maxWidth: layout.small,
          mx: 'auto'
        })}
      >
        For self-hosted n8n. Every operation is a call to the{' '}
        <Link href='/api'>Microlink API</Link>, the same one behind the{' '}
        <Link href='/integrations/sdk'>SDK</Link> and the{' '}
        <Link href='/integrations/cli'>CLI</Link>.
      </Text>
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
          maxWidth: layout.normal,
          width: '100%',
          textAlign: 'left'
        })}
      >
        {HERO_FEATURES.map(({ title, description, icon }) => (
          <FeatureItem
            key={title}
            mark={icon}
            markColors={ACCENT_CHIP}
            title={title}
            titleLineHeight={0}
            description={description}
          />
        ))}
      </Box>
    </Flex>
  </Section>
)

export default Hero
