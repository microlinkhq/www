import React from 'react'
import { theme } from 'theme'
import { CURSOR_LOGO } from 'helpers/agent-clients'
import { unavatarDomainUrl } from 'helpers/unavatar'

import Box from 'components/elements/Box'

const SKILL_AGENTS = [
  { name: 'Claude', domain: 'claude.ai' },
  { name: 'Cursor', domain: 'cursor.com', logo: CURSOR_LOGO },
  { name: 'ChatGPT', domain: 'chatgpt.com' }
]

const nameCss = theme({
  display: 'inline-flex',
  alignItems: 'center',
  gap: 1,
  whiteSpace: 'nowrap',
  verticalAlign: 'middle'
})

const AgentIcon = ({ domain, logo }) => (
  <Box
    as='img'
    alt=''
    width={16}
    height={16}
    decoding='async'
    src={logo || unavatarDomainUrl(domain)}
    css={theme({
      display: 'block',
      width: '16px',
      height: '16px',
      borderRadius: 2,
      flexShrink: 0
    })}
  />
)

export const AgentNames = ({ agents = SKILL_AGENTS }) =>
  agents.map((agent, index) => (
    <React.Fragment key={agent.name}>
      {index > 0 && ', '}
      <Box as='span' css={nameCss}>
        <AgentIcon domain={agent.domain} logo={agent.logo} />
        {agent.name}
      </Box>
    </React.Fragment>
  ))
