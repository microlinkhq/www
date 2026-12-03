import React from 'react'
import { theme } from 'theme'
import Box from 'components/elements/Box'

export const Platform = ({ icon, children }) => (
  <Box
    as='span'
    css={theme({ display: 'inline-flex', alignItems: 'baseline', gap: 1 })}
  >
    <Box
      as='svg'
      aria-hidden
      viewBox='0 0 24 24'
      fill={`#${icon.hex}`}
      css={theme({
        width: '0.8em',
        height: '0.8em',
        flexShrink: 0,
        alignSelf: 'center'
      })}
    >
      <path d={icon.path} />
    </Box>
    {children}
  </Box>
)
