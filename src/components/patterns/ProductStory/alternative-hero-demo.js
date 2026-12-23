import React from 'react'
import styled from 'styled-components'
import { layout, theme } from 'theme'
import Box from 'components/elements/Box'
import Caps from 'components/elements/Caps'
import Terminal from 'components/elements/Terminal/Terminal'
import Text from 'components/elements/Text'

const HeroCodeLink = styled('a')`
  ${({ $fontSize }) =>
    theme({
      color: 'link',
      fontFamily: 'mono',
      whiteSpace: 'nowrap',
      fontSize: $fontSize
    })}
  text-decoration: underline;
  text-underline-offset: 2px;

  &:hover {
    text-decoration: underline;
  }
`

export const HeroTerminal = ({ label, command, note, maxWidth, pt }) => (
  <Box css={theme({ width: '100%', maxWidth, minWidth: 0, pt })}>
    <Caps
      css={theme({
        fontSize: 0,
        color: 'black60',
        pb: 2,
        display: 'block',
        textAlign: 'center'
      })}
    >
      {label}
    </Caps>
    <Terminal blinkCursor={false} autoHeight>
      {command}
    </Terminal>
    <Text
      css={theme({
        pt: 2,
        fontSize: 0,
        color: 'black60',
        lineHeight: 2,
        textAlign: 'center'
      })}
    >
      {note}
    </Text>
  </Box>
)

export const HeroLiveDemo = ({
  intro,
  href,
  ariaLabel,
  textFontSize = 1,
  linkFontSize = [0, 1, 1, 1],
  children
}) => (
  <>
    <Text
      css={theme({
        pt: [3, 3, 4, 4],
        fontSize: 1,
        color: 'black',
        textAlign: 'center'
      })}
    >
      {intro}
    </Text>
    <Text
      css={theme({
        pt: 2,
        fontSize: textFontSize,
        lineHeight: 2,
        textAlign: 'center',
        maxWidth: layout.large,
        mx: 'auto'
      })}
    >
      <HeroCodeLink
        href={href}
        target='_blank'
        rel='noopener noreferrer'
        aria-label={ariaLabel}
        $fontSize={linkFontSize}
      >
        {children}
      </HeroCodeLink>
    </Text>
  </>
)
