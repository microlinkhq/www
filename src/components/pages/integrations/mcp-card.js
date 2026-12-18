import React from 'react'
import styled from 'styled-components'

import Flex from 'components/elements/Flex'
import Text from 'components/elements/Text'
import { riseInOnScroll } from 'helpers/rise-in'
import { theme } from 'theme'

const BACKGROUNDS = { tinted: 'pinky', plain: 'white' }

const cardStyle = tone =>
  theme({
    flexDirection: 'column',
    alignItems: 'flex-start',
    minWidth: 0,
    bg: BACKGROUNDS[tone],
    color: 'black',
    border: 1,
    borderColor: 'black10',
    borderRadius: 3,
    p: 4,
    textAlign: 'left'
  })

const Shell = styled(Flex)`
  ${riseInOnScroll}
  ${props => cardStyle(props.$tone)(props)}
`

export const McpCard = ({
  tone,
  title,
  description,
  actions,
  footerLabel,
  children
}) => (
  <Shell $tone={tone}>
    <Text
      as='h3'
      css={theme({ m: 0, color: 'black', fontSize: 2, fontWeight: 'bold' })}
    >
      {title}
    </Text>
    <Text css={theme({ mt: 3, color: 'black60' })}>{description}</Text>
    <Flex
      css={theme({
        mt: 4,
        gap: 3,
        alignItems: 'center',
        flexWrap: 'wrap'
      })}
    >
      {actions}
    </Flex>
    <Flex css={theme({ flexDirection: 'column', mt: 'auto', pt: 5 })}>
      <Text css={theme({ m: 0, fontSize: 0, color: 'black60' })}>
        {footerLabel}
      </Text>
      {children}
    </Flex>
  </Shell>
)
