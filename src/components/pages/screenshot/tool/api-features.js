import { theme, SECTION_VERTICAL_SPACING } from 'theme'
import React from 'react'

import { Link } from 'components/elements/Link'
import Subhead from 'components/elements/Subhead'

import Features from 'components/patterns/Features/Features'

const DEFAULT_PITCH =
  "No servers to maintain, no load balancers, no paying for capacity you don't use. Microlink lets you spend more time building and less time configuring"

export const ApiFeatures = ({
  title,
  highlight,
  pitch = DEFAULT_PITCH,
  features
}) => (
  <Features
    css={theme({ px: 4, py: SECTION_VERTICAL_SPACING })}
    title={
      <Subhead css={{ width: '100%', textAlign: 'left' }}>
        {title}{' '}
        <span
          css={{
            display: 'block',
            color: '#fd494a',
            width: '100%',
            textAlign: 'left'
          }}
        >
          {highlight}
        </span>
      </Subhead>
    }
    caption={
      <>
        {pitch}, with easy integration via{' '}
        <Link href='/screenshot'>Screenshot API</Link>.
      </>
    }
    features={features}
  />
)
