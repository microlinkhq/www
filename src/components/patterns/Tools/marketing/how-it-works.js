import { layout, theme, SECTION_VERTICAL_SPACING } from 'theme'
import React from 'react'

import Caps from 'components/elements/Caps'
import Container from 'components/elements/Container'
import Flex from 'components/elements/Flex'
import Subhead from 'components/elements/Subhead'
import Text from 'components/elements/Text'

import {
  SectionIcon,
  StepCard
} from 'components/patterns/Tools/marketing/cards'

const VARIANTS = {
  compact: {
    gap: [2, 2, 3, 4],
    card: { px: 1, py: [3, 3, 4, 4] },
    titleSize: 1,
    titleWeight: 'regular'
  },
  roomy: {
    gap: [3, 3, 4, 4],
    card: {},
    titleSize: 0,
    titleWeight: 'bold'
  }
}

const StepsHeading = ({ children }) => (
  <Subhead
    css={theme({
      pt: [3, 3, 4, 4],
      px: 3,
      maxWidth: layout.large
    })}
  >
    {children}
  </Subhead>
)

export const HowItWorks = ({
  title,
  heading = <StepsHeading>{title}</StepsHeading>,
  steps,
  variant = 'roomy',
  stepTitleWeight = VARIANTS[variant].titleWeight,
  children
}) => {
  const { gap, card, titleSize } = VARIANTS[variant]

  return (
    <Container
      as='section'
      id='how-it-works'
      css={theme({
        alignItems: 'center',
        width: '100%',
        py: SECTION_VERTICAL_SPACING
      })}
    >
      {heading}
      <Flex
        css={theme({
          flexDirection: 'row',
          flexWrap: 'wrap',
          justifyContent: 'center',
          gap,
          pt: [2, 2, 3, 3]
        })}
      >
        {steps.map(({ icon: Icon, title, description }) => (
          <StepCard key={title} css={theme(card)}>
            <SectionIcon icon={Icon} />
            <Caps
              as='h3'
              css={theme({
                fontWeight: stepTitleWeight,
                pb: 2,
                fontSize: titleSize
              })}
            >
              {title}
            </Caps>
            <Text css={theme({ fontSize: 1, color: 'black60', lineHeight: 2 })}>
              {description}
            </Text>
          </StepCard>
        ))}
      </Flex>
      {children}
    </Container>
  )
}
