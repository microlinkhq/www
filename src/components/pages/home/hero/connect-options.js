import { CLIENT_GROUPS, clientsOf } from 'helpers/agent-clients'
import { INTEGRATIONS_PATH, SETUP_PROMPT } from 'helpers/agent-setup'

const GROUP_FOOTERS = {
  chat: {
    id: 'all-clients',
    label: 'Every client, step by step',
    href: INTEGRATIONS_PATH
  },
  coding: {
    id: 'setup-prompt',
    label: 'Copy the setup prompt for any agent',
    copy: SETUP_PROMPT,
    copies: 'the Microlink setup prompt'
  }
}

const menuRow = ({ id, label, domain, logo, summary, path }) => ({
  id,
  label,
  domain,
  logo,
  description: summary,
  href: path
})

export const CONNECT_GROUPS = CLIENT_GROUPS.map(({ value, label }) => ({
  value,
  label,
  clients: clientsOf(value).map(menuRow),
  footer: GROUP_FOOTERS[value]
}))

export const TRIGGER_LOGOS = ['claude.ai', 'chatgpt.com', 'cursor.com']

export const isExternal = href => /^https?:/.test(href)
