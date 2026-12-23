import React from 'react'
import { theme } from 'theme'

import Box from 'components/elements/Box'

import { FeaturedToolCard } from 'components/patterns/Tools/ToolCards'
import { findTool } from 'components/patterns/Tools/toolCatalog'

import { SectionContainer, SectionHead } from './shared'

export const ToolCardCta = ({ tool }) => {
  const card = findTool(tool.cta.href)
  return (
    <SectionContainer id='playground'>
      <SectionHead title={tool.title} caption={tool.caption} />
      {card && (
        <Box
          css={theme({
            width: '100%',
            maxWidth: ['100%', '550px', '600px', '600px'],
            mx: 'auto'
          })}
        >
          <FeaturedToolCard
            {...card}
            cardCss={{ height: '100%' }}
            titleCss={{ fontSize: [2, 2, 2, 2] }}
            descriptionCss={{ color: 'black60' }}
          />
        </Box>
      )}
    </SectionContainer>
  )
}
