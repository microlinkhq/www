import React from 'react'

import Box from 'components/elements/Box'
import Container from 'components/elements/Container'
import Subhead from 'components/elements/Subhead'
import Text from 'components/elements/Text'
import Terminal from 'components/elements/Terminal/Terminal'
import { agentCopy } from 'helpers/agent-copy'
import { layout, SECTION_VERTICAL_SPACING, theme } from 'theme'

export const AgentInstructions = ({ clients, url }) => (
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
    <Terminal
      title='microlink.io'
      autoHeight
      blinkCursor={false}
      showFade={false}
      showAction={false}
      css={theme({ mt: 4, textAlign: 'left' })}
    >
      <Box
        as='pre'
        css={theme({
          m: 0,
          px: 2,
          fontFamily: 'inherit',
          fontSize: 'inherit',
          lineHeight: 'inherit',
          whiteSpace: 'pre-wrap'
        })}
      >
        {agentCopy({ clients, url })}
      </Box>
    </Terminal>
  </Container>
)
