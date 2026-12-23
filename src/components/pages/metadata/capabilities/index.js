import React from 'react'
import { SECTION_VERTICAL_SPACING, theme } from 'theme'
import Container from 'components/elements/Container'
import Flex from 'components/elements/Flex'
import { STORY_LAYOUT } from 'components/patterns/ProductStory/shared'
import { toColor, extractPalette, extractLogoUrl } from './palette'
import { CapabilitiesIntro } from './intro'
import { CapabilitiesPreview } from './preview'

export const Capabilities = ({ currentUrl, currentData }) => {
  const palette = extractPalette(currentData)
    .flatMap(entry => {
      const color = toColor(entry)
      return color ? [color] : []
    })
    .slice(0, 6)
  const logoUrl = extractLogoUrl(currentData)

  return (
    <Container
      id='capabilities'
      as='section'
      css={theme({
        alignItems: 'center',
        maxWidth: '100%',
        bg: 'pinky',
        px: [3, 3, 4, 5],
        py: SECTION_VERTICAL_SPACING
      })}
    >
      <Flex
        css={theme({
          width: '100%',
          maxWidth: STORY_LAYOUT.maxWidth,
          mx: 'auto',
          flexDirection: ['column', 'column', 'column', 'row'],
          alignItems: ['center', 'center', 'center', 'stretch'],
          gap: [4, 4, 5, STORY_LAYOUT.gap[3]]
        })}
      >
        <CapabilitiesPreview
          currentUrl={currentUrl}
          currentData={currentData}
          palette={palette}
          logoUrl={logoUrl}
        />
        <CapabilitiesIntro />
      </Flex>
    </Container>
  )
}
