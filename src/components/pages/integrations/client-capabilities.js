import React from 'react'

import Box from 'components/elements/Box'
import Text from 'components/elements/Text'
import { CAPABILITIES, LISTING_INTRO } from 'helpers/mcp-listing'
import { theme } from 'theme'

import { SectionShell } from './section-shell'

export const ClientCapabilities = () => (
  <SectionShell id='capabilities' title='What it can do'>
    <Text css={theme({ mt: 3, color: 'black80', textAlign: 'left' })}>
      {LISTING_INTRO}
    </Text>
    <Box
      as='dl'
      css={theme({
        display: 'grid',
        gridTemplateColumns: ['1fr', '1fr', 'repeat(2, 1fr)', 'repeat(2, 1fr)'],
        columnGap: 4,
        rowGap: 3,
        m: 0,
        mt: 4,
        width: '100%',
        fontFamily: 'sans',
        fontSize: 1,
        lineHeight: 2,
        textAlign: 'left'
      })}
    >
      {CAPABILITIES.map(({ name, text }) => (
        <div key={name}>
          <Text as='dt' css={theme({ fontWeight: 'bold', color: 'black' })}>
            {name}
          </Text>
          <Text as='dd' css={theme({ m: 0, color: 'black60' })}>
            {text}
          </Text>
        </div>
      ))}
    </Box>
  </SectionShell>
)
