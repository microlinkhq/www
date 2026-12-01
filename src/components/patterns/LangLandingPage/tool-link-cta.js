import React from 'react'
import { theme } from 'theme'

import Flex from 'components/elements/Flex'

import ArrowLink from 'components/patterns/ArrowLink'

import { SectionContainer, SectionHead } from './shared'

export const ToolLinkCta = ({ tool }) => (
  <SectionContainer id='playground'>
    <SectionHead title={tool.title} caption={tool.caption} />
    <Flex
      css={theme({
        justifyContent: 'center',
        fontSize: ['24px', '28px', '30px', '32px']
      })}
    >
      <ArrowLink href={tool.cta.href}>{tool.cta.label}</ArrowLink>
    </Flex>
  </SectionContainer>
)
