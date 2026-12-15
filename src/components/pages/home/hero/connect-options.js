import {
  AGENTS_PATH,
  CLAUDE_CODE_REMOTE_COMMAND,
  CLAUDE_CONNECTOR_URL,
  CODEX_REMOTE_COMMAND,
  CURSOR_INSTALL_URL,
  GEMINI_CLI_REMOTE_COMMAND,
  MCP_SERVER_URL,
  VSCODE_INSTALL_URL
} from 'helpers/agent-setup'

export const CONNECT_GROUPS = [
  {
    value: 'chat',
    label: 'AI Chat',
    clients: [
      {
        id: 'claude',
        label: 'Claude',
        domain: 'claude.ai',
        description: 'Opens the connector form',
        href: CLAUDE_CONNECTOR_URL,
        action: 'Add',
        cta: 'Add to Claude'
      },
      {
        id: 'chatgpt',
        label: 'ChatGPT',
        domain: 'chatgpt.com',
        description: 'Paste it in Plugins, on the web',
        copy: MCP_SERVER_URL,
        copies: 'the Microlink MCP URL for ChatGPT'
      },
      {
        id: 'grok-bot',
        label: 'Grok Bot',
        domain: 'grok.com',
        logo: '/images/agents/grok.svg',
        description: 'Paste it in Connectors',
        copy: MCP_SERVER_URL,
        copies: 'the Microlink MCP URL for Grok'
      }
    ],
    footer: {
      id: 'all-clients',
      label: 'Every client, step by step',
      href: AGENTS_PATH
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
        description: 'Run it, then /mcp to sign in',
        copy: CLAUDE_CODE_REMOTE_COMMAND,
        copies: 'the Claude Code command'
      },
      {
        id: 'codex',
        label: 'Codex',
        domain: 'chatgpt.com',
        description: 'Run it, then sign in',
        copy: CODEX_REMOTE_COMMAND,
        copies: 'the Codex command'
      },
      {
        id: 'cursor',
        label: 'Cursor',
        domain: 'cursor.com',
        description: 'Installs it in Cursor',
        href: CURSOR_INSTALL_URL,
        action: 'Install',
        cta: 'Install in Cursor',
        desktopOnly: true
      },
      {
        id: 'vscode',
        label: 'VS Code',
        domain: 'code.visualstudio.com',
        description: 'Installs it for GitHub Copilot',
        href: VSCODE_INSTALL_URL,
        action: 'Install',
        cta: 'Install in VS Code',
        desktopOnly: true
      },
      {
        id: 'gemini-cli',
        label: 'Gemini CLI',
        domain: 'gemini.google.com',
        description: 'Run it, then sign in',
        copy: GEMINI_CLI_REMOTE_COMMAND,
        copies: 'the Gemini CLI command'
      }
    ],
    footer: {
      id: 'agents',
      label: 'Copy the MCP URL for another agent',
      copy: MCP_SERVER_URL,
      copies: 'the Microlink MCP URL'
    }
  }
]

export const TRIGGER_LOGOS = ['claude.ai', 'chatgpt.com', 'cursor.com']

export const isExternal = href => /^https?:/.test(href)
