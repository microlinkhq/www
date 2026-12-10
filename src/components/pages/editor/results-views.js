import React from 'react'
import { theme } from 'theme'

import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import Text from 'components/elements/Text'
import { highlightSource } from 'components/elements/CodeEditor/highlight-source'
import { getLanguageTheme } from 'components/elements/CodeEditor/theme'

export const Kbd = ({ children }) => (
  <Text
    as='kbd'
    css={theme({
      fontFamily: 'mono',
      fontSize: 0,
      border: 1,
      borderColor: 'gray4',
      borderRadius: 2,
      px: 2,
      py: '2px',
      mx: 1
    })}
  >
    {children}
  </Text>
)

export const SyntaxHighlight = ({ children, language = 'json' }) => (
  <Box
    as='pre'
    css={[
      theme({
        m: 0,
        p: 3,
        fontFamily: 'mono',
        fontSize: 0,
        lineHeight: 2,
        overflow: 'auto',
        height: '100%',
        color: 'black'
      }),
      getLanguageTheme(language)
    ]}
    dangerouslySetInnerHTML={{
      __html: highlightSource(String(children), language)
    }}
  />
)

export const Centered = ({ children }) => (
  <Flex
    css={theme({
      height: '100%',
      alignItems: 'center',
      justifyContent: 'center',
      p: 4,
      color: 'black60',
      textAlign: 'center'
    })}
  >
    {children}
  </Flex>
)

export const LogRow = ({ type, children }) => {
  const tone = type === 'error' ? 'red' : type === 'warn' ? 'orange' : 'blue'
  return (
    <Flex
      css={theme({
        alignItems: 'flex-start',
        gap: 2,
        py: 2,
        px: 3,
        borderBottom: 1,
        borderBottomColor: 'black05',
        color: `${tone}8`
      })}
    >
      <Text
        as='span'
        css={theme({
          fontFamily: 'mono',
          fontSize: 0,
          fontWeight: 'bold',
          minWidth: '48px'
        })}
      >
        {type}
      </Text>
      <Text
        as='span'
        css={theme({
          fontFamily: 'mono',
          fontSize: 0,
          whiteSpace: 'pre-wrap',
          overflowWrap: 'anywhere'
        })}
      >
        {children}
      </Text>
    </Flex>
  )
}

export const toPayload = value => {
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    const { response, ...payload } = value
    return payload
  }
  return value
}

export const countLogs = logs =>
  Object.values(logs || {}).reduce((total, items) => total + items.length, 0)

export const LOG_ORDER = ['log', 'debug', 'info', 'warn', 'error']
