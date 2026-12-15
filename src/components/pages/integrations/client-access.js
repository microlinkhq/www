import React from 'react'

import Text from 'components/elements/Text'
import { BEFORE_CONNECTING, DATA_ACCESS } from 'helpers/mcp-listing'
import { theme } from 'theme'

import { SectionShell } from './section-shell'

const paragraphCss = theme({
  mt: 3,
  color: 'black80',
  lineHeight: 2,
  textAlign: 'left'
})

export const ClientAccess = () => (
  <SectionShell id='access' title='What it can access'>
    {DATA_ACCESS.map(sentence => (
      <Text key={sentence} css={paragraphCss}>
        {sentence}
      </Text>
    ))}
    <Text css={paragraphCss}>
      <strong>What you need:</strong> {BEFORE_CONNECTING}
    </Text>
  </SectionShell>
)
