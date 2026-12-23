import React from 'react'
import styled, { keyframes } from 'styled-components'
import { SECTION_VERTICAL_SPACING, borders, colors, layout, theme } from 'theme'

import Box from 'components/elements/Box'
import Container from 'components/elements/Container'
import Flex from 'components/elements/Flex'
import Subhead from 'components/elements/Subhead'

import Caption from 'components/patterns/Caption/Caption'
import { FeaturedToolCard } from 'components/patterns/Tools/ToolCards'
import { findTool } from 'components/patterns/Tools/toolCatalog'

const DEFAULT_ACCENT = '#3e55ff'

const PINK_BAND = {
  bg: 'pinky',
  borderTop: `${borders[1]} ${colors.pinkest}`,
  borderBottom: `${borders[1]} ${colors.pinkest}`
}

const livePulse = accent => keyframes`
  0%, 62% { color: inherit; }
  70%, 90% { color: ${accent}; }
  100% { color: inherit; }
`

const LiveText = styled('span')`
  animation: ${({ $accent }) => livePulse($accent)} 1.5s ease-in-out infinite;

  @media (prefers-reduced-motion: reduce) {
    animation: none;
    color: ${({ $accent }) => $accent};
  }
`

export const ToolCard = ({ href }) => (
  <FeaturedToolCard
    {...findTool(href)}
    cardCss={{ height: '100%' }}
    titleCss={{ fontSize: [2, 2, 2, 2] }}
    descriptionCss={{ color: 'black60' }}
  />
)

export const PlaygroundSection = ({
  accent = DEFAULT_ACCENT,
  highlighted = false,
  caption,
  children
}) => (
  <Container
    as='section'
    id='playground'
    css={theme({
      alignItems: 'center',
      width: '100%',
      ...(highlighted ? PINK_BAND : null),
      py: SECTION_VERTICAL_SPACING,
      px: [1, 1, 5, 5]
    })}
  >
    <Flex
      css={theme({
        width: '100%',
        mx: 'auto',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 3
      })}
    >
      <Subhead
        css={theme({
          textAlign: 'center'
        })}
      >
        Try it <LiveText $accent={accent}>live</LiveText>, right now
      </Subhead>
      <Caption
        css={theme({
          px: [4, 4, 4, 0],
          maxWidth: layout.large,
          textAlign: 'center'
        })}
      >
        {caption}
      </Caption>
      {children}
    </Flex>
  </Container>
)

export const ToolPlayground = ({
  toolHrefs,
  toolMaxWidth = '720px',
  footer,
  children,
  ...props
}) => (
  <PlaygroundSection caption={children} {...props}>
    <Flex
      css={theme({
        width: '100%',
        justifyContent: 'center',
        maxWidth: layout.large,
        pt: 4,
        gap: [4, 4, 4, 4],
        flexDirection: ['column', 'column', 'row', 'row'],
        alignItems: ['center', 'center', 'stretch', 'stretch']
      })}
    >
      {toolHrefs.map(href => (
        <Box
          key={href}
          css={theme({
            width: '100%',
            maxWidth: ['550px', '550px', toolMaxWidth, toolMaxWidth],
            flex: [null, null, 1, 1]
          })}
        >
          <ToolCard href={href} />
        </Box>
      ))}
    </Flex>
    {footer}
  </PlaygroundSection>
)
