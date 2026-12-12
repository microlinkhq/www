import {
  AGENT_SETUP_PROMPT,
  CODEX_INSTALL_COMMAND,
  MCP_CONFIG_JSON,
  MCP_INSTALL_COMMAND
} from 'helpers/agent-setup'

const MCP_DOCS_PATH = '/docs/api/getting-started/mcp'

const chatUrl = base => `${base}${encodeURIComponent(AGENT_SETUP_PROMPT)}`

export const CONNECT_GROUPS = [
  {
    value: 'chat',
    label: 'AI Chat',
    clients: [
      {
        id: 'claude',
        label: 'Claude',
        domain: 'claude.ai',
        description: 'Sets it up with you in a new chat',
        href: chatUrl('https://claude.ai/new?q='),
        action: 'Open'
      },
      {
        id: 'chatgpt',
        label: 'ChatGPT',
        domain: 'chatgpt.com',
        description: 'Sets it up with you in a new chat',
        href: chatUrl('https://chatgpt.com/?q='),
        action: 'Open'
      },
      {
        id: 'grok-bot',
        label: 'Grok Bot',
        domain: 'grok.com',
        logo: '/images/agents/grok.svg',
        description: 'Paste the setup prompt in a chat',
        copy: AGENT_SETUP_PROMPT,
        copies: 'the setup prompt for Grok Bot'
      },
      {
        id: 'muse',
        label: 'Muse',
        domain: 'muse.ai',
        logo: '/images/agents/muse.png',
        description: 'Sets it up with you in a new chat',
        href: chatUrl('https://muse.ai/?prompt='),
        action: 'Open'
      }
    ],
    footer: {
      id: 'other-clients',
      label: 'Other MCP clients',
      href: MCP_DOCS_PATH
    }
  },
  {
    value: 'coding',
    label: 'Coding agents',
    clients: [
      {
        id: 'claude-code',
        label: 'Claude Code',
        domain: 'claude.ai',
        description: 'Runs in your terminal',
        copy: MCP_INSTALL_COMMAND,
        copies: 'the Claude Code install command'
      },
      {
        id: 'codex',
        label: 'Codex',
        domain: 'chatgpt.com',
        description: 'Runs in your terminal',
        copy: CODEX_INSTALL_COMMAND,
        copies: 'the Codex install command'
      },
      {
        id: 'cursor',
        label: 'Cursor',
        domain: 'cursor.com',
        description: 'Goes in .cursor/mcp.json',
        copy: MCP_CONFIG_JSON,
        copies: 'the MCP config for .cursor/mcp.json'
      }
    ],
    footer: {
      id: 'agents',
      label: 'Copy prompt for another agent',
      copy: AGENT_SETUP_PROMPT,
      copies: 'a setup prompt for any AI agent'
    }
  }
]

export const TRIGGER_LOGOS = ['claude.ai', 'chatgpt.com', 'cursor.com']

export const isExternal = href => /^https?:/.test(href)
