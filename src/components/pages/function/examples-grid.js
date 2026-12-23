import React from 'react'
import styled from 'styled-components'
import { theme } from 'theme'

import Box from 'components/elements/Box'
import { FunctionExampleCard } from 'components/patterns/FunctionExampleCard'

import { glanceItems } from './glance-items'

const Grid = styled(Box)(
  theme({
    display: 'grid',
    gap: 3,
    width: '100%',
    gridTemplateColumns: [
      'minmax(0, 1fr)',
      'minmax(0, 1fr)',
      'repeat(2, minmax(0, 1fr))',
      'repeat(6, minmax(0, 1fr))'
    ]
  })
)

export const FunctionExamplesGrid = () => (
  <Grid>
    {glanceItems.map(item => (
      <FunctionExampleCard
        key={item.id}
        href={item.href}
        title={item.title}
        code={item.code}
        span={item.span}
        clip
      />
    ))}
  </Grid>
)
