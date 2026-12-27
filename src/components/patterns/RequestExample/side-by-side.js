import React from 'react'
import { theme } from 'theme'

import Box from 'components/elements/Box'

export const SideBySide = ({ children }) => (
  <Box
    css={theme({
      display: 'grid',
      gridTemplateColumns: [
        'minmax(0, 1fr)',
        'minmax(0, 1fr)',
        'repeat(2, minmax(0, 1fr))'
      ],
      alignItems: 'start',
      gap: 3,
      width: '100%'
    })}
  >
    {children}
  </Box>
)
