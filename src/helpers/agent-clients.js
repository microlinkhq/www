import {
  CLAUDE_CODE_REMOTE_COMMAND,
  CLAUDE_CONNECTOR_URL,
  CODEX_REMOTE_COMMAND,
  CURSOR_CONFIG_JSON,
  CURSOR_INSTALL_URL,
  GEMINI_CLI_REMOTE_COMMAND,
  MCP_SERVER_URL,
  VSCODE_ADD_COMMAND,
  VSCODE_INSTALL_URL,
  integrationPath
} from './agent-setup'

export const CLIENT_GROUPS = [
  { value: 'chat', label: 'AI Chat', title: 'AI chat apps' },
  { value: 'coding', label: 'Coding agents', title: 'Coding agents' }
]

const VERIFY_PROMPT = 'Take a screenshot of https://example.com'

export const AGENT_CLIENTS = [
  {
    id: 'claude',
    group: 'chat',
    label: 'Claude',
    domain: 'claude.ai',
    covers: 'claude.ai, Claude Desktop and the Claude mobile apps',
    menu: {
      description: 'Opens the connector form',
      href: CLAUDE_CONNECTOR_URL,
      action: 'Add',
      cta: 'Add to Claude'
    },
    steps: [
      'Open Claude with the Microlink connector already filled in, and sign in to Claude if it asks.',
      'Press **Add**, then **Connect**, and sign in to Microlink.',
      `Ask Claude: “${VERIFY_PROMPT}”.`
    ],
    notes: [
      'Claude Desktop and the Claude mobile apps use the connectors of your Claude account, so one setup covers them too.',
      'The Claude Free plan allows one custom connector. Team and Enterprise workspaces need an owner to add it.'
    ],
    agent: [
      'You cannot add a connector to yourself. Reply with this link and ask the person to open it, press **Add**, then **Connect**, and sign in to Microlink:',
      `\`${CLAUDE_CONNECTOR_URL}\``,
      'It also covers Claude Desktop and the Claude mobile apps.'
    ]
  },
  {
    id: 'chatgpt',
    group: 'chat',
    label: 'ChatGPT',
    domain: 'chatgpt.com',
    covers: 'ChatGPT on the web',
    menu: {
      description: 'Paste it in Plugins, on the web',
      copy: MCP_SERVER_URL,
      copies: 'the Microlink MCP URL for ChatGPT'
    },
    steps: [
      'Open chatgpt.com on a computer and go to **Plugins**.',
      `Press **+**, then **Add custom MCP server**. Name it Microlink and paste \`${MCP_SERVER_URL}\` as the URL.`,
      'Sign in to Microlink when ChatGPT asks.',
      `Ask ChatGPT: “${VERIFY_PROMPT}”.`
    ],
    notes: [
      'OpenAI documents custom MCP servers for ChatGPT Business, Enterprise and Edu workspaces, added on the web. On Business, an admin or owner adds it.'
    ],
    agent: [
      'You cannot add a connector to yourself. Tell the person to open chatgpt.com on a computer, go to **Plugins**, press **+**, choose **Add custom MCP server**, name it Microlink, paste this URL and sign in to Microlink:',
      `\`${MCP_SERVER_URL}\``
    ]
  },
  {
    id: 'grok',
    group: 'chat',
    label: 'Grok',
    domain: 'grok.com',
    logo: '/images/agents/grok.svg',
    covers: 'Grok on the web',
    menu: {
      description: 'Paste it in Connectors',
      copy: MCP_SERVER_URL,
      copies: 'the Microlink MCP URL for Grok'
    },
    steps: [
      'Open grok.com and go to **Connectors**.',
      `Press **New connector**, choose **Custom** and paste \`${MCP_SERVER_URL}\`.`,
      'Sign in to Microlink when Grok asks.',
      `Ask Grok: “${VERIFY_PROMPT}”.`
    ],
    notes: [],
    agent: [
      'You cannot add a connector to yourself. Tell the person to open grok.com, go to **Connectors**, press **New connector**, choose **Custom**, paste this URL and sign in to Microlink:',
      `\`${MCP_SERVER_URL}\``
    ]
  },
  {
    id: 'claude-code',
    group: 'coding',
    label: 'Claude Code',
    domain: 'claude.ai',
    covers: 'Claude Code in every project',
    menu: {
      description: 'Run it, then /mcp to sign in',
      copy: CLAUDE_CODE_REMOTE_COMMAND,
      copies: 'the Claude Code command'
    },
    steps: [
      'Run the command above in your terminal.',
      'Start Claude Code, run `/mcp`, pick **microlink** and sign in to Microlink.',
      `Ask Claude Code: “${VERIFY_PROMPT}”.`
    ],
    notes: [
      '`--scope user` makes Microlink available in every project, not only the current one.'
    ],
    agent: [
      `Run \`${CLAUDE_CODE_REMOTE_COMMAND}\`.`,
      'Then ask the person to run `/mcp`, pick **microlink** and sign in to Microlink in the browser. The tools load after that, so ask them to restart the session if they do not appear.'
    ]
  },
  {
    id: 'codex',
    group: 'coding',
    label: 'Codex',
    domain: 'chatgpt.com',
    covers: 'the Codex CLI, the Codex app and the IDE extension',
    menu: {
      description: 'Run it, then sign in',
      copy: CODEX_REMOTE_COMMAND,
      copies: 'the Codex command'
    },
    steps: [
      'Run the command above in your terminal.',
      'Codex opens the Microlink sign-in in your browser. Sign in.',
      `Ask Codex: “${VERIFY_PROMPT}”.`
    ],
    notes: [
      'The Codex CLI, the Codex app and the IDE extension share one configuration, so one command covers all three.'
    ],
    agent: [
      `Run \`${CODEX_REMOTE_COMMAND}\`. It opens the Microlink sign-in in the browser: ask the person to sign in.`,
      'If the sign-in does not open, run `codex mcp login microlink`.'
    ]
  },
  {
    id: 'cursor',
    group: 'coding',
    label: 'Cursor',
    domain: 'cursor.com',
    covers: 'Cursor',
    menu: {
      description: 'Installs it in Cursor',
      href: CURSOR_INSTALL_URL,
      action: 'Install',
      cta: 'Install in Cursor',
      desktopOnly: true
    },
    steps: [
      'Open the install link on the computer where Cursor runs, and confirm the install in Cursor.',
      'Sign in to Microlink when Cursor asks.',
      `Ask Cursor: “${VERIFY_PROMPT}”.`
    ],
    notes: [
      `No install link? Add \`${CURSOR_CONFIG_JSON}\` to \`~/.cursor/mcp.json\`.`
    ],
    agent: [
      `Add the \`microlink\` server to \`~/.cursor/mcp.json\`, merging it into the existing \`mcpServers\` object instead of replacing the file: \`${CURSOR_CONFIG_JSON}\`.`,
      'Then ask the person to sign in to Microlink when Cursor asks.'
    ]
  },
  {
    id: 'vscode',
    group: 'coding',
    label: 'VS Code',
    domain: 'code.visualstudio.com',
    covers: 'GitHub Copilot in VS Code',
    menu: {
      description: 'Installs it for GitHub Copilot',
      href: VSCODE_INSTALL_URL,
      action: 'Install',
      cta: 'Install in VS Code',
      desktopOnly: true
    },
    steps: [
      'Open the install link on the computer where VS Code runs, and press **Install** in VS Code.',
      'Sign in to Microlink when VS Code asks.',
      `Ask Copilot in agent mode: “${VERIFY_PROMPT}”.`
    ],
    notes: [`No install link? Run \`${VSCODE_ADD_COMMAND}\`.`],
    agent: [
      `Run \`${VSCODE_ADD_COMMAND}\`.`,
      'Then ask the person to sign in to Microlink when VS Code asks.'
    ]
  },
  {
    id: 'gemini-cli',
    group: 'coding',
    label: 'Gemini CLI',
    domain: 'gemini.google.com',
    covers: 'Gemini CLI in every project',
    menu: {
      description: 'Run it, then sign in',
      copy: GEMINI_CLI_REMOTE_COMMAND,
      copies: 'the Gemini CLI command'
    },
    steps: [
      'Run the command above in your terminal.',
      'Start Gemini CLI and sign in to Microlink when it asks. If it does not, run `/mcp auth microlink`.',
      `Ask Gemini: “${VERIFY_PROMPT}”.`
    ],
    notes: [],
    agent: [
      `Run \`${GEMINI_CLI_REMOTE_COMMAND}\`.`,
      'Then ask the person to run `/mcp auth microlink` and sign in to Microlink.'
    ]
  }
].map(client => ({ ...client, path: integrationPath(client.id) }))

export const clientById = id => AGENT_CLIENTS.find(client => client.id === id)

export const clientsOf = group =>
  AGENT_CLIENTS.filter(client => client.group === group)

export { VERIFY_PROMPT }
