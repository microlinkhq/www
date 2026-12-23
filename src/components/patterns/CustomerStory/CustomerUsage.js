import { theme } from 'theme'
import React from 'react'

import Subhead from 'components/elements/Subhead'

import { Eyebrow } from './chrome'
import { ACCENT } from './customers'
import { Section, SectionInner } from './primitives'

export const CustomerUsage = ({ title, spacing = { pb: 0 }, children }) => (
  <Section css={theme(spacing)}>
    <SectionInner>
      <Eyebrow accent={ACCENT} css={theme({ pb: 2, display: 'block' })}>
        How they use Microlink
      </Eyebrow>
      <Subhead css={theme({ textAlign: 'left' })}>{title}</Subhead>
      {children}
    </SectionInner>
  </Section>
)
