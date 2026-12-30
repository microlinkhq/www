import React from 'react'
import { theme } from 'theme'
import Text from 'components/elements/Text'

export const Note = props => (
  <Text
    as='p'
    css={theme({
      m: 0,
      pt: 3,
      fontSize: 1,
      color: 'black80',
      textAlign: 'center'
    })}
    {...props}
  />
)
