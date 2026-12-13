import {
  AGENT_SETUP_PROMPT,
  CLAUDE_CODE_USER_INSTALL_COMMAND,
  CODEX_INSTALL_COMMAND,
  commandPrompt,
  configPrompt
} from 'helpers/agent-setup'

const MCP_DOCS_PATH = '/docs/api/getting-started/mcp'

const prefill = (base, prompt) => `${base}${encodeURIComponent(prompt)}`

const chatUrl = base => prefill(base, AGENT_SETUP_PROMPT)

export const CODING_AGENT_PROMPTS = {
  'claude-code': commandPrompt(CLAUDE_CODE_USER_INSTALL_COMMAND),
  codex: commandPrompt(CODEX_INSTALL_COMMAND),
  cursor: configPrompt('Add this to `.cursor/mcp.json`:')
}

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
        description: 'Sets it up with you in a new session',
        href: prefill(
          'claude-cli://open?q=',
          CODING_AGENT_PROMPTS['claude-code']
        ),
        action: 'Open'
      },
      {
        id: 'codex',
        label: 'Codex',
        domain: 'chatgpt.com',
        description: 'Sets it up with you in a new thread',
        href: prefill('codex://new?prompt=', CODING_AGENT_PROMPTS.codex),
        action: 'Open'
      },
      {
        id: 'cursor',
        label: 'Cursor',
        domain: 'cursor.com',
        description: 'Sets it up with you in a new chat',
        href: prefill(
          'cursor://anysphere.cursor-deeplink/prompt?text=',
          CODING_AGENT_PROMPTS.cursor
        ),
        action: 'Open'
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
