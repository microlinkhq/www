import { breakpoints, colors, layout, theme } from 'theme'
import { Chrome } from 'components/icons/Chrome'
import React from 'react'
import styled from 'styled-components'

import Box from 'components/elements/Box'
import { Button } from 'components/elements/Button/Button'
import Caps from 'components/elements/Caps'
import Flex from 'components/elements/Flex'
import Heading from 'components/elements/Heading'
import Text from 'components/elements/Text'

import ArrowLink from 'components/patterns/ArrowLink'
import { ChromeChip } from 'components/patterns/ChromeExtensionBanner/ChromeExtensionBanner'
import {
  Section,
  SectionInner
} from 'components/patterns/CustomerStory/primitives'

import { trackEvent } from 'helpers/gtag'

const HeroGrid = styled(Box)`
  display: grid;
  grid-template-columns: 1fr;
  ${theme({ gap: [4, 4, 5, 5] })}
  align-items: center;

  @media (min-width: ${breakpoints[2]}) {
    grid-template-columns: 3fr 2fr;
  }
`

const HeroMockup = styled(Box)`
  position: relative;
  width: 100%;
  max-width: 300px;
  ${theme({ mx: 'auto' })}
`

const HeroMockupGlow = styled(Box)`
  position: absolute;
  inset: 8%;
  border-radius: 50%;
  filter: blur(64px);
  pointer-events: none;
`

export const ExtensionHero = ({
  extension: { accent, glow, mockup: Mockup, storeUrl, eventName },
  headline,
  headlineAccent,
  tryHref,
  tryLabel = 'Or try it online first',
  note,
  spacing = { pt: [3, 3, 4, 4], pb: [3, 3, 4, 4] },
  children
}) => (
  <Section as='header' css={theme(spacing)}>
    <SectionInner>
      <HeroGrid>
        <Box>
          <ChromeChip css={theme({ mb: [3, 3, 4, 4] })}>
            <Chrome size={14} color={colors.black80} />
            <Caps css={theme({ fontSize: 0, fontWeight: 'bold' })}>
              Chrome extension
            </Caps>
          </ChromeChip>
          <Heading
            variant={null}
            css={theme({ textAlign: 'left', scrollMarginTop: 4 })}
          >
            {headline}{' '}
            <span css={theme({ color: accent.text })}>{headlineAccent}</span>
          </Heading>
          <Text
            as='p'
            css={theme({ pt: [3, 3, 4, 4], maxWidth: layout.normal })}
          >
            {children}
          </Text>
          <Flex
            css={theme({
              pt: [3, 3, 4, 4],
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 3
            })}
          >
            <Button
              as='a'
              variant='featured'
              href={storeUrl}
              target='_blank'
              rel='noopener noreferrer'
              onClick={() => trackEvent(eventName)}
            >
              Add to Chrome
            </Button>
            <ArrowLink
              href={tryHref}
              css={theme({ color: 'link', fontWeight: 'bold', fontSize: 1 })}
            >
              {tryLabel}
            </ArrowLink>
          </Flex>
          {note && (
            <Caps
              as='p'
              css={theme({
                fontFamily: 'mono',
                fontSize: 0,
                fontWeight: 'bold',
                color: 'black50',
                letterSpacing: '0.08em',
                m: 0,
                pt: 3
              })}
            >
              {note}
            </Caps>
          )}
        </Box>
        <HeroMockup aria-hidden='true'>
          <HeroMockupGlow
            css={`
              background: ${colors[glow]};
              opacity: 0.5;
            `}
          />
          <Box css={theme({ position: 'relative', zIndex: 1 })}>
            <Mockup />
          </Box>
        </HeroMockup>
      </HeroGrid>
    </SectionInner>
  </Section>
)
