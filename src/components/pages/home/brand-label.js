import React from 'react'
import { theme } from 'theme'
import Text from 'components/elements/Text'

export const BrandLabel = ({ color = 'black60', children }) => (
  <Text as='span' css={theme({ fontSize: 0, fontFamily: 'mono', color })}>
    {children}
  </Text>
)
