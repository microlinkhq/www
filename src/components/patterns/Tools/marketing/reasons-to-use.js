import { layout, theme, SECTION_VERTICAL_SPACING } from 'theme'
import React from 'react'

import Box from 'components/elements/Box'
import Caps from 'components/elements/Caps'
import Container from 'components/elements/Container'
import Subhead from 'components/elements/Subhead'
import Text from 'components/elements/Text'

import Caption from 'components/patterns/Caption/Caption'

import { UseCaseCard } from 'components/patterns/Tools/marketing/cards'

export const ReasonsToUse = ({
  title,
  titleVariant = 'gradient',
  intro,
  reasons,
  children
}) => (
  <Container
    as='section'
    id='why-choose'
    css={theme({
      alignItems: 'center',
      py: SECTION_VERTICAL_SPACING,
      bg: 'pinky'
    })}
  >
    <Subhead variant={titleVariant}>{title}</Subhead>
    {intro && (
      <Caption
        css={theme({
          pt: [3, 3, 4, 4],
          px: [1, 1, 3, 3],
          maxWidth: layout.large
        })}
      >
        {intro}
      </Caption>
    )}
    <Box
      css={theme({
        display: 'grid',
        gridTemplateColumns: ['1fr', '1fr', '1fr 1fr', '1fr 1fr 1fr'],
        gap: 3,
        pt: intro ? [3, 3, 4, 4] : [4, 4, 5, 5],
        maxWidth: [layout.normal, layout.normal, layout.large, layout.large]
      })}
    >
      {reasons.map(({ title, description }) => (
        <UseCaseCard key={title}>
          <Caps as='h3' css={theme({ fontWeight: 'bold', pb: 2, fontSize: 1 })}>
            {title}
          </Caps>
          <Text css={theme({ fontSize: 1, color: 'black60', lineHeight: 2 })}>
            {description}
          </Text>
        </UseCaseCard>
      ))}
    </Box>
    {children}
  </Container>
)
