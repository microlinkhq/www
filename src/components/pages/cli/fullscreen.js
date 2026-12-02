import React, { useRef } from 'react'
import styled from 'styled-components'

import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import LineBreak from 'components/elements/LineBreak'
import { Link } from 'components/elements/Link'
import Text from 'components/elements/Text'

import { space, theme } from 'theme'
import { visuallyHiddenCss } from 'helpers/visually-hidden'

import {
  CLI_VERSION,
  XTERM_PROMPT_CARET_CSS,
  XTERM_SURFACE_CSS
} from './shared'
import { useCliTerminal } from './use-cli-terminal'

import '@xterm/xterm/css/xterm.css'

const CliLink = styled(Link)`
  ${theme({
    color: 'white80',
    fontSize: 'inherit',
    textDecoration: 'underline',
    _hover: { color: 'white' }
  })}
`

const Fullscreen = () => {
  const surfaceRef = useRef(null)
  useCliTerminal(surfaceRef, { attract: false, share: true })

  return (
    <Flex
      as='main'
      id='main-content'
      tabIndex={-1}
      css={theme({
        position: 'fixed',
        top: 0,
        right: 0,
        bottom: 0,
        left: 0,
        flexDirection: 'column',
        overflow: 'hidden',
        height: '100dvh',
        touchAction: 'manipulation',
        bg: 'black'
      })}
    >
      <Box
        as='a'
        href='#cli-terminal'
        onClick={e => {
          const input = surfaceRef.current?.querySelector(
            'textarea.xterm-helper-textarea'
          )
          if (!input) return
          e.preventDefault()
          input.focus()
        }}
        css={theme({
          position: 'absolute',
          width: '1px',
          height: '1px',
          overflow: 'hidden',
          clip: 'rect(0, 0, 0, 0)',
          whiteSpace: 'nowrap',
          zIndex: 9999,
          '&:focus': {
            position: 'fixed',
            top: 0,
            left: 0,
            width: 'auto',
            height: 'auto',
            overflow: 'visible',
            clip: 'auto',
            p: 3,
            bg: 'link',
            color: 'white',
            fontWeight: 'bold'
          }
        })}
      >
        Skip to terminal
      </Box>
      <Text as='h1' css={visuallyHiddenCss}>
        Microlink CLI
      </Text>
      <Text
        as='p'
        css={theme({
          flexShrink: 0,
          py: 3,
          px: [3, 3, 4, 4],
          fontSize: 1,
          lineHeight: 0,
          color: 'white60',
          borderTop: 1,
          borderBottom: 1,
          borderColor: 'white10'
        })}
      >
        <Text as='span' css={theme({ fontSize: 'inherit', color: 'white' })}>
          Microlink CLI v{CLI_VERSION}
        </Text>{' '}
        in your browser.
        <LineBreak breakpoints={[0, 1]} /> Type{' '}
        <span css={theme({ color: 'white' })}>help</span> for commands.{' '}
        <CliLink href='/integrations/cli'>Install the CLI</CliLink>.
      </Text>
      <Box
        id='cli-terminal'
        ref={surfaceRef}
        tabIndex={-1}
        role='application'
        aria-label='Interactive Microlink CLI'
        css={[
          theme({
            flex: 1,
            minHeight: 0,
            width: '100%',
            bg: 'black',
            p: [3, 3, 4, 4],
            '--cli-bleed': [space[3], space[3], space[4], space[4]],
            ...XTERM_SURFACE_CSS
          }),
          XTERM_PROMPT_CARET_CSS
        ]}
      />
    </Flex>
  )
}

export default Fullscreen
