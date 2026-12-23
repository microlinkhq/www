import { theme } from 'theme'
import React from 'react'

import Flex from 'components/elements/Flex'
import Subhead from 'components/elements/Subhead'
import { Eyebrow } from 'components/patterns/CustomerStory/chrome'
import {
  Section,
  SectionInner
} from 'components/patterns/CustomerStory/primitives'

import { StepCard } from './StepCard'

export const ExtensionSteps = ({
  extension: { accent },
  title,
  steps,
  spacing
}) => (
  <Section id='how-it-works' css={theme({ ...spacing, scrollMarginTop: 4 })}>
    <SectionInner>
      <Eyebrow accent={accent} css={theme({ pb: 2, display: 'block' })}>
        How it works
      </Eyebrow>
      <Subhead css={theme({ textAlign: 'left' })}>{title}</Subhead>
      <Flex
        css={theme({
          pt: [3, 3, 4, 4],
          gap: [3, 3, 4, 4],
          flexDirection: 'column',
          alignItems: 'stretch'
        })}
      >
        {steps.map((step, index) => (
          <StepCard
            key={step.kicker}
            accent={accent}
            number={index + 1}
            {...step}
          />
        ))}
      </Flex>
    </SectionInner>
  </Section>
)
