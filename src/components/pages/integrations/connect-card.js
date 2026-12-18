import { Check } from 'lucide-react'
import React from 'react'

import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import Text from 'components/elements/Text'
import { MCP_SERVER_URL, SETUP_PROMPT } from 'helpers/agent-setup'
import { FREE_PLAN_REQUESTS_PER_DAY } from 'helpers/free-tier'
import { layout, theme } from 'theme'

import { CopyField } from './copy-field'
import { trackSetupPromptCopy } from './shared'

const ICON_SIZE = 16

const FACTS = [
  'Sign in once, no API key to paste',
  'Twenty-one product tools over one server URL',
  `Free account with ${FREE_PLAN_REQUESTS_PER_DAY} requests a day, no credit card`
]

const Label = ({ children }) => (
  <Text
    css={theme({
      m: 0,
      mb: 2,
      fontSize: 1,
      fontWeight: 'bold',
      color: 'black'
    })}
  >
    {children}
  </Text>
)

const Rule = () => (
  <Box
    as='span'
    aria-hidden='true'
    css={theme({ flex: 1, borderTop: 1, borderTopColor: 'black10' })}
  />
)

export const ConnectCard = () => (
  <Box
    css={theme({
      width: '100%',
      maxWidth: layout.small,
      p: [3, 3, 4, 4],
      bg: 'white',
      border: 1,
      borderColor: 'black10',
      borderBottom: 0,
      borderTopLeftRadius: 4,
      borderTopRightRadius: 4,
      boxShadow: 2
    })}
  >
    <Label>Paste this into your agent</Label>
    <CopyField
      highlight
      label='Microlink setup prompt'
      value={SETUP_PROMPT}
      onCopy={trackSetupPromptCopy}
    />
    <Flex css={theme({ alignItems: 'center', gap: 3, py: 3 })}>
      <Rule />
      <Text css={theme({ m: 0, fontSize: 0, color: 'black60' })}>
        or add the server yourself
      </Text>
      <Rule />
    </Flex>
    <CopyField label='Microlink MCP server URL' value={MCP_SERVER_URL} />
    <Box as='ul' css={theme({ m: 0, mt: 3, p: 0 })}>
      {FACTS.map(fact => (
        <Flex
          as='li'
          key={fact}
          css={theme({ alignItems: 'center', gap: 2, pt: 1 })}
        >
          <Text
            as='span'
            aria-hidden='true'
            css={theme({ display: 'flex', flex: 'none', color: 'link' })}
          >
            <Check size={ICON_SIZE} />
          </Text>
          <Text as='span' css={theme({ fontSize: 1, color: 'black60' })}>
            {fact}
          </Text>
        </Flex>
      ))}
    </Box>
  </Box>
)
