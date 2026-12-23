import React from 'react'

import Box from 'components/elements/Box'
import { FeatureItem } from 'components/pages/integrations/feature-item'
import { QuickStart } from 'components/pages/integrations/quick-start'

import { theme } from 'theme'

import { HERO_FEATURES, INSTALL_SNIPPET } from './shared'

const FEATURE_MARK_COLORS = { bg: 'red0', border: 'red2' }

export const HeroQuickStart = () => (
  <QuickStart
    label='Quick start'
    labelColor='black80'
    ariaLabel='Install Microlink CLI'
  >
    {INSTALL_SNIPPET}
  </QuickStart>
)

export const HeroFeatures = () => (
  <Box
    as='ul'
    css={theme({
      gridArea: 'features',
      listStyle: 'none',
      m: 0,
      p: 0,
      minWidth: 0,
      maxWidth: ['100%', '100%', '520px', '540px'],
      mx: ['auto', 'auto', 0, 0],
      display: 'flex',
      flexDirection: 'column',
      gap: 3,
      width: '100%',
      textAlign: 'left'
    })}
  >
    {HERO_FEATURES.map(({ title, description, icon }) => (
      <FeatureItem
        key={title}
        mark={icon}
        markColors={FEATURE_MARK_COLORS}
        title={title}
        titleAs='h2'
        titleLineHeight={1.2}
        description={description}
      />
    ))}
  </Box>
)
