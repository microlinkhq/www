import React from 'react'

import Box from 'components/elements/Box'
import Text from 'components/elements/Text'
import { EXAMPLE_PROMPTS } from 'helpers/mcp-listing'
import { theme } from 'theme'

import { SectionShell } from './section-shell'

export const ClientExamples = ({ client }) => (
  <SectionShell id='examples' title='Try it'>
    <Text css={theme({ mt: 3, color: 'black80', textAlign: 'left' })}>
      Once it is connected, ask {client.label}:
    </Text>
    <Box
      as='ul'
      css={theme({
        listStyle: 'none',
        m: 0,
        mt: 3,
        p: 0,
        width: '100%',
        fontFamily: 'sans',
        textAlign: 'left'
      })}
    >
      {EXAMPLE_PROMPTS.map(({ prompt, tool }) => (
        <Box
          as='li'
          key={prompt}
          css={theme({ py: 3, borderBottom: 1, borderBottomColor: 'black05' })}
        >
          <Text css={theme({ color: 'black' })}>“{prompt}”</Text>
          <Text
            css={theme({
              mt: 1,
              fontFamily: 'mono',
              fontSize: 0,
              color: 'black50'
            })}
          >
            {tool}
          </Text>
        </Box>
      ))}
    </Box>
  </SectionShell>
)
