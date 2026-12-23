import { theme } from 'theme'
import React from 'react'

import Subhead from 'components/elements/Subhead'
import { Eyebrow } from 'components/patterns/CustomerStory/chrome'
import {
  Section,
  SectionInner
} from 'components/patterns/CustomerStory/primitives'

export const ExtensionOverview = ({
  extension: { accent },
  title,
  spacing = { pt: [4, 4, 5, 5], pb: 0 },
  children
}) => (
  <Section css={theme(spacing)}>
    <SectionInner>
      <Eyebrow accent={accent} css={theme({ pb: 3, display: 'block' })}>
        What it does
      </Eyebrow>
      <Subhead css={theme({ pb: [3, 3, 4, 4], textAlign: 'left' })}>
        {title}
      </Subhead>
      {children}
    </SectionInner>
  </Section>
)
