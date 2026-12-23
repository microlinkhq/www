import { theme } from 'theme'
import React from 'react'

import Subhead from 'components/elements/Subhead'
import { Eyebrow } from 'components/patterns/CustomerStory/chrome'
import {
  Section,
  SectionInner
} from 'components/patterns/CustomerStory/primitives'

import { FeatureCard, FeatureGrid } from './FeatureGrid'

export const ExtensionFeatures = ({
  extension: { accent },
  title,
  features,
  spacing = { pt: 0 }
}) => (
  <Section css={theme(spacing)}>
    <SectionInner>
      <Eyebrow accent={accent} css={theme({ pb: 2, display: 'block' })}>
        Features
      </Eyebrow>
      <Subhead css={theme({ pb: [3, 3, 4, 4], textAlign: 'left' })}>
        {title}
      </Subhead>
      <FeatureGrid>
        {features.map(feature => (
          <FeatureCard key={feature.title} accent={accent} {...feature} />
        ))}
      </FeatureGrid>
    </SectionInner>
  </Section>
)
