import {
  CLAUDE_CODE_REMOTE_COMMAND,
  CLAUDE_CONNECTOR_URL,
  CODEX_REMOTE_COMMAND,
  CURSOR_CONFIG_JSON,
  GEMINI_CLI_REMOTE_COMMAND,
  MCP_SERVER_URL,
  VSCODE_ADD_COMMAND,
  integrationPath
} from './agent-setup'

export const CLIENT_GROUPS = [
  { value: 'chat', label: 'AI Chat', title: 'AI chat apps' },
  { value: 'coding', label: 'Coding agents', title: 'Coding agents' }
]

export const VERIFY_URL = 'https://microlink.io'

export const VERIFY_PROMPT = `Take a screenshot of ${VERIFY_URL}`

const code = text => ({ code: text })

export const AGENT_CLIENTS = [
  {
    id: 'claude',
    group: 'chat',
    label: 'Claude',
    domain: 'claude.ai',
    covers: 'claude.ai, Claude Desktop and the Claude mobile apps',
    summary: 'One link, then sign in',
    notes: [
      'Claude Desktop and the Claude mobile apps use the connectors of your Claude account, so one setup covers them too.',
      'The Claude Free plan allows one custom connector. Team and Enterprise workspaces need an owner to add it.'
    ],
    agent: [
      'If you can run shell commands (you are Claude Code), run',
      code(CLAUDE_CODE_REMOTE_COMMAND),
      'then ask the person to run `/mcp`, pick **microlink** and sign in to Microlink. If you are claude.ai, Claude Desktop or a Claude mobile app, you cannot add a connector to yourself.',
      'Reply with this link and ask the person to open it, press **Add**, then **Connect**, and sign in to Microlink:',
      code(CLAUDE_CONNECTOR_URL)
    ]
  },
  {
    id: 'chatgpt',
    group: 'chat',
    label: 'ChatGPT',
    domain: 'chatgpt.com',
    covers: 'ChatGPT on the web',
    summary: 'Custom MCP server, on the web',
    notes: [
      'OpenAI documents custom MCP servers for ChatGPT Business, Enterprise and Edu workspaces, added on the web. On Business, an admin or owner adds it.'
    ],
    agent: [
      'You cannot add a connector to yourself. Tell the person to open chatgpt.com on a computer, go to **Plugins**, press **+**, choose **Add custom MCP server**, name it Microlink, paste this URL and sign in to Microlink:',
      code(MCP_SERVER_URL)
    ]
  },
  {
    id: 'grok',
    group: 'chat',
    label: 'Grok',
    domain: 'grok.com',
    logo: '/images/agents/grok.svg',
    covers: 'Grok on the web',
    summary: 'Custom connector, on the web',
    notes: [],
    agent: [
      'You cannot add a connector to yourself. Tell the person to open grok.com, go to **Connectors**, press **New connector**, choose **Custom**, paste this URL and sign in to Microlink:',
      code(MCP_SERVER_URL)
    ]
  },
  {
    id: 'claude-code',
    group: 'coding',
    label: 'Claude Code',
    domain: 'claude.ai',
    covers: 'Claude Code in every project',
    summary: 'One prompt, then sign in',
    notes: [
      '`--scope user` makes Microlink available in every project, not only the current one.'
    ],
    agent: [
      'Run:',
      code(CLAUDE_CODE_REMOTE_COMMAND),
      'Then ask the person to run `/mcp`, pick **microlink** and sign in to Microlink in the browser. The tools load after that, so ask them to restart the session if they do not appear.'
    ]
  },
  {
    id: 'codex',
    group: 'coding',
    label: 'Codex',
    domain: 'chatgpt.com',
    covers: 'the Codex CLI, the Codex app and the IDE extension',
    summary: 'One prompt, then sign in',
    notes: [
      'The Codex CLI, the Codex app and the IDE extension share one configuration, so one command covers all three.'
    ],
    agent: [
      'Run:',
      code(CODEX_REMOTE_COMMAND),
      'It opens the Microlink sign-in in the browser: ask the person to sign in. If the sign-in does not open, run `codex mcp login microlink`.'
    ]
  },
  {
    id: 'cursor',
    group: 'coding',
    label: 'Cursor',
    domain: 'cursor.com',
    covers: 'Cursor',
    summary: 'One prompt, then sign in',
    notes: [],
    agent: [
      'Add the `microlink` server to `~/.cursor/mcp.json`, merging it into the existing `mcpServers` object instead of replacing the file:',
      code(CURSOR_CONFIG_JSON),
      'Then ask the person to sign in to Microlink when Cursor asks.'
    ]
  },
  {
    id: 'vscode',
    group: 'coding',
    label: 'VS Code',
    domain: 'code.visualstudio.com',
    covers: 'GitHub Copilot in VS Code',
    summary: 'One prompt, then sign in',
    notes: [],
    agent: [
      'Run:',
      code(VSCODE_ADD_COMMAND),
      'Then ask the person to sign in to Microlink when VS Code asks.'
    ]
  },
  {
    id: 'gemini-cli',
    group: 'coding',
    label: 'Gemini CLI',
    domain: 'gemini.google.com',
    covers: 'Gemini CLI in every project',
    summary: 'One prompt, then sign in',
    notes: [],
    agent: [
      'Run:',
      code(GEMINI_CLI_REMOTE_COMMAND),
      'Then ask the person to run `/mcp auth microlink` and sign in to Microlink.'
    ]
  }
].map(client => ({ ...client, path: integrationPath(client.id) }))

export const clientById = id => AGENT_CLIENTS.find(client => client.id === id)

export const clientsOf = group =>
  AGENT_CLIENTS.filter(client => client.group === group)
