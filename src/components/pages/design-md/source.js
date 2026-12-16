import React from 'react'
import { theme } from 'theme'
import Box from 'components/elements/Box'

const MAX_SOURCE_HEIGHT = 720

export const Source = ({ code, label }) => (
  <Box
    as='pre'
    tabIndex={0}
    aria-label={label}
    css={theme({
      m: 0,
      mt: 4,
      p: 3,
      bg: 'gray0',
      border: 1,
      borderColor: 'black10',
      borderRadius: 3,
      fontFamily: 'mono',
      fontSize: 0,
      lineHeight: 2,
      color: 'black80',
      overflow: 'auto',
      maxHeight: `${MAX_SOURCE_HEIGHT}px`,
      whiteSpace: 'pre'
    })}
  >
    {code}
  </Box>
)
