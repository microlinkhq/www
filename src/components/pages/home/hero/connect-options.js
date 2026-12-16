import { AGENT_CLIENTS } from 'helpers/agent-clients'
import { INTEGRATIONS_PATH, SETUP_PROMPT } from 'helpers/agent-setup'

export const CONNECT_FOOTERS = [
  {
    id: 'all-clients',
    label: 'Every AI chat, step by step',
    href: INTEGRATIONS_PATH
  },
  {
    id: 'setup-prompt',
    label: 'Copy the setup prompt for any agent',
    copy: SETUP_PROMPT,
    copies: 'the Microlink setup prompt'
  }
]

export const CONNECT_CLIENTS = AGENT_CLIENTS.map(
  ({ id, label, domain, logo, summary, path }) => ({
    id,
    label,
    domain,
    logo,
    description: summary,
    href: path
  })
)

export const TRIGGER_LOGOS = ['claude.ai', 'chatgpt.com', 'perplexity.ai']
