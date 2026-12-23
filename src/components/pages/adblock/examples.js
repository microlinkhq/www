import { theme } from 'theme'
import React from 'react'

import Subhead from 'components/elements/Subhead'

import { Eyebrow, FeatureSection } from 'components/patterns/FeatureStory'

import { UseCaseSwitcher } from './use-cases'

export const Examples = ({ title, panels }) => (
  <FeatureSection id='examples'>
    <Eyebrow>Examples</Eyebrow>
    <Subhead css={theme({ textAlign: 'left', pb: [3, 3, 4, 4] })}>
      {title}
    </Subhead>
    <UseCaseSwitcher panels={panels} />
  </FeatureSection>
)
