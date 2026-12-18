import React from 'react'

import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import { clientById } from 'helpers/agent-clients'
import { visuallyHiddenCss } from 'helpers/visually-hidden'
import { theme } from 'theme'

import { ClientLogo } from './client-card'

const STACKED_LOGO_SIZE = 40
const STACK_OVERLAP = '-10px'

export const CODING_AGENTS = [
  { label: 'Claude Code', domain: 'claude.ai' },
  { label: 'Codex', domain: 'chatgpt.com' },
  { label: 'Cursor', domain: 'cursor.com' },
  clientById('hermes'),
  clientById('openclaw')
]

export const AgentLogos = () => (
  <Flex as='ul' css={theme({ m: 0, mt: 2, p: 0, pl: '10px' })}>
    {CODING_AGENTS.map(agent => (
      <Box
        as='li'
        key={agent.label}
        title={agent.label}
        css={theme({ display: 'flex', ml: STACK_OVERLAP })}
      >
        <ClientLogo client={agent} size={STACKED_LOGO_SIZE} />
        <span css={visuallyHiddenCss}>{agent.label}</span>
      </Box>
    ))}
  </Flex>
)
