import React from 'react'
import { theme } from 'theme'
import Text from 'components/elements/Text'

export const SavedLabel = ({ children = 'Saved example' }) => (
  <Text
    css={theme({
      position: 'absolute',
      right: 2,
      bottom: 2,
      zIndex: 1,
      px: 2,
      bg: 'gray1',
      color: 'black80',
      fontSize: 0,
      fontWeight: 'bold',
      lineHeight: 2,
      borderRadius: 2
    })}
  >
    {children}
  </Text>
)
