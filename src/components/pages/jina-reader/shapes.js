import { layout, theme } from 'theme'
import React from 'react'

import Box from 'components/elements/Box'
import Text from 'components/elements/Text'

import {
  Section,
  SectionHeader
} from 'components/patterns/ProductStory/section'
import { AlternativeNeedsTable } from 'components/patterns/ProductStory/alternative-needs-table'

import { SHAPES } from './shared'

export const Shapes = () => (
  <Section id='shapes' bg='pinky'>
    <SectionHeader title={SHAPES.title} caption={SHAPES.caption} />

    <AlternativeNeedsTable
      columns={SHAPES.columns}
      rows={SHAPES.rows}
      competitorKey='jina'
    />

    <Box css={theme({ pt: [3, 3, 4, 4], mx: 'auto', maxWidth: layout.normal })}>
      <Text css={theme({ fontSize: 0, color: 'black60', lineHeight: 2 })}>
        {SHAPES.footnote}
      </Text>
    </Box>
  </Section>
)
