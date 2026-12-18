import React from 'react'
import styled from 'styled-components'

import Flex from 'components/elements/Flex'
import Text from 'components/elements/Text'
import { riseInOnScroll } from 'helpers/rise-in'
import { theme } from 'theme'

const Shell = styled(Flex)`
  ${riseInOnScroll}
`

const TONES = {
  light: { bg: 'pinky', color: 'black', muted: 'black60', border: 'black10' },
  dark: { bg: 'black', color: 'white', muted: 'white60', border: 'black' }
}

export const McpCard = ({
  tone,
  title,
  description,
  actions,
  footerLabel,
  children
}) => {
  const { bg, color, muted, border } = TONES[tone]
  return (
    <Shell
      css={theme({
        flexDirection: 'column',
        alignItems: 'flex-start',
        minWidth: 0,
        bg,
        color,
        border: 1,
        borderColor: border,
        borderRadius: 3,
        p: 4,
        textAlign: 'left'
      })}
    >
      <Text
        as='h3'
        css={theme({ m: 0, color, fontSize: 2, fontWeight: 'bold' })}
      >
        {title}
      </Text>
      <Text css={theme({ mt: 3, color: muted })}>{description}</Text>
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
        <Text css={theme({ m: 0, fontSize: 0, color: muted })}>
          {footerLabel}
        </Text>
        {children}
      </Flex>
    </Shell>
  )
}
