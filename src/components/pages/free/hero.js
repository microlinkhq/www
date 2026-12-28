import React from 'react'

import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import Heading from 'components/elements/Heading'
import Text from 'components/elements/Text'
import { AgentLogos } from 'components/pages/integrations/agent-logos'
import { CopyField } from 'components/pages/integrations/copy-field'
import ArrowLink from 'components/patterns/ArrowLink'
import {
  Facts,
  FREE_KEY_FACTS
} from 'components/patterns/CallToAction/free-key'
import Caption from 'components/patterns/Caption/Caption'
import { SignupButton } from 'components/patterns/SignupButton'
import { SETUP_PROMPT } from 'helpers/agent-setup'
import { HOME_CONTENT_WIDTH } from 'helpers/content-width'
import { trackEvent } from 'helpers/gtag'
import { SECTION_VERTICAL_SPACING, theme } from 'theme'

import { CATALOG_ID } from './catalog-section'
import { FreePass } from './free-pass'
import { TOUCH_LINK } from './touch-link'

const trackPromptCopy = () =>
  trackEvent('free setup prompt', { client: 'any', action: 'copy' })

const AgentSetup = () => (
  <Box css={theme({ pt: 4 })}>
    <Flex
      css={theme({
        pb: 2,
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 3
      })}
    >
      <Text css={theme({ fontSize: 1, fontWeight: 'bold' })}>
        Paste this into your agent
      </Text>
      <AgentLogos />
    </Flex>
    <CopyField
      highlight
      label='Microlink setup prompt'
      value={SETUP_PROMPT}
      onCopy={trackPromptCopy}
    />
  </Box>
)

export const Hero = () => (
  <Box
    as='section'
    id='hero'
    css={theme({
      width: '100%',
      px: [3, 3, 4, 4],
      pt: [3, 3, 4, 4],
      pb: SECTION_VERTICAL_SPACING
    })}
  >
    <Box
      css={theme({
        display: 'grid',
        gridTemplateColumns: [
          'minmax(0, 1fr)',
          'minmax(0, 1fr)',
          'minmax(0, 6fr) minmax(0, 5fr)'
        ],
        alignItems: 'center',
        gap: [5, 5, 5, 5],
        maxWidth: HOME_CONTENT_WIDTH,
        mx: 'auto'
      })}
    >
      <Box css={theme({ minWidth: 0 })}>
        <Heading variant={null} css={theme({ textAlign: 'left' })}>
          Free APIs for your agent
        </Heading>
        <Caption
          forwardedAs='p'
          css={theme({ pt: 3, textAlign: 'left', color: 'black70' })}
        >
          Screenshots, Markdown, search and web data from any URL. One key, no
          credit card.
        </Caption>
        <AgentSetup />
        <Flex
          css={theme({ pt: 4, gap: 3, flexWrap: 'wrap', alignItems: 'center' })}
        >
          <SignupButton cta='free:hero'>Get your free API key</SignupButton>
          <ArrowLink href={`#${CATALOG_ID}`} css={theme(TOUCH_LINK)}>
            Browse the free APIs
          </ArrowLink>
        </Flex>
        <Facts facts={FREE_KEY_FACTS} />
      </Box>
      <Flex css={theme({ justifyContent: 'center', px: [2, 3, 0, 0] })}>
        <FreePass />
      </Flex>
    </Box>
  </Box>
)
