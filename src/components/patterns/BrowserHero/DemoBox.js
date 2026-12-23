import React from 'react'
import { theme } from 'theme'
import Box from 'components/elements/Box'

export const DemoBox = ({ inline = false, children }) => (
  <Box
    css={theme({
      display: inline ? 'inline-flex' : 'flex',
      flexDirection: 'column',
      maxWidth: ['100%', '95%', '85%', '100%'],
      width: ['100%', '95%', '85%', '100%'],
      minWidth: inline ? null : 0,
      position: 'relative'
    })}
  >
    {children}
  </Box>
)
