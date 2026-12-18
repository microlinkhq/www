import React from 'react'

import Box from 'components/elements/Box'
import Terminal from 'components/elements/Terminal/Terminal'
import { theme } from 'theme'

export const AgentSteps = ({ copy }) => (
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
      {copy}
    </Box>
  </Terminal>
)
