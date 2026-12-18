import React from 'react'

import Container from 'components/elements/Container'
import Subhead from 'components/elements/Subhead'
import Text from 'components/elements/Text'
import { layout, SECTION_VERTICAL_SPACING, theme } from 'theme'

import { AgentSteps } from './agent-steps'

export const AgentInstructions = ({ copy }) => (
  <Container
    as='section'
    id='for-agents'
    aria-labelledby='for-agents-title'
    css={theme({
      alignItems: 'center',
      maxWidth: layout.normal,
      py: SECTION_VERTICAL_SPACING,
      px: 4
    })}
  >
    <Subhead id='for-agents-title'>For AI agents</Subhead>
    <Text css={theme({ mt: 3, color: 'black60', textAlign: 'center' })}>
      The steps your agent follows when you paste the prompt.
    </Text>
    <AgentSteps copy={copy} />
  </Container>
)
