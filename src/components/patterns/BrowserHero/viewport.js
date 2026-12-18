import React from 'react'
import { theme } from 'theme'
import Flex from 'components/elements/Flex'
import Text from 'components/elements/Text'

export const VIEWPORT_HEIGHT = ['440px', '480px', '520px', '560px']

export const Notice = ({ children }) => (
  <Flex
    css={theme({
      height: '100%',
      alignItems: 'center',
      justifyContent: 'center',
      textAlign: 'center',
      px: 4
    })}
  >
    <Text css={theme({ color: 'black60' })}>{children}</Text>
  </Flex>
)
