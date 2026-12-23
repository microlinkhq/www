import React from 'react'
import { theme } from 'theme'
import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'

export const PreviewCard = ({ children }) => (
  <Flex
    css={theme({
      width: '100%',
      height: '100%',
      alignItems: 'center',
      justifyContent: 'center',
      px: 3
    })}
  >
    <Box
      css={theme({
        width: '100%',
        maxWidth: '260px',
        bg: 'white',
        border: 1,
        borderColor: 'black10',
        borderRadius: 2,
        overflow: 'hidden',
        boxShadow: 2
      })}
    >
      {children}
    </Box>
  </Flex>
)
