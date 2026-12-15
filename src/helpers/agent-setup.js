export const MCP_SERVER_URL = 'https://mcp.microlink.io'

export const SITE_HOST = 'microlink.io'

export const SITE_ORIGIN = `https://${SITE_HOST}`

export const INTEGRATIONS_PATH = '/integrations'

export const integrationPath = id => `${INTEGRATIONS_PATH}/${id}`

export const AGENT_CLIENT_IDS = [
  'claude',
  'chatgpt',
  'grok',
  'claude-code',
  'codex',
  'cursor',
  'vscode',
  'gemini-cli'
]

export const AGENT_CLIENT_PATHS = AGENT_CLIENT_IDS.map(integrationPath)

export const setupPrompt = (path = INTEGRATIONS_PATH) =>
  `Set up Microlink from ${SITE_HOST}${path}`

export const SETUP_PROMPT = setupPrompt()

export const CONNECT_INSTRUCTIONS = `set it up from ${SITE_HOST}${INTEGRATIONS_PATH} first.`

const MCP_SERVER_NAME = 'microlink'

export const CLAUDE_CODE_REMOTE_COMMAND = `claude mcp add --scope user --transport http ${MCP_SERVER_NAME} ${MCP_SERVER_URL}`

export const CODEX_REMOTE_COMMAND = `codex mcp add ${MCP_SERVER_NAME} --url ${MCP_SERVER_URL}`

export const GEMINI_CLI_REMOTE_COMMAND = `gemini mcp add --scope user --transport http ${MCP_SERVER_NAME} ${MCP_SERVER_URL}`

export const CLAUDE_CONNECTOR_URL = `https://claude.ai/customize/connectors?modal=add-custom-connector&connectorName=Microlink&connectorUrl=${encodeURIComponent(
  MCP_SERVER_URL
)}`

export const CURSOR_INSTALL_URL = `cursor://anysphere.cursor-deeplink/mcp/install?name=${MCP_SERVER_NAME}&config=${encodeURIComponent(
  btoa(JSON.stringify({ url: MCP_SERVER_URL }))
)}`

export const CURSOR_CONFIG_JSON = JSON.stringify({
  mcpServers: { [MCP_SERVER_NAME]: { url: MCP_SERVER_URL } }
})

const VSCODE_SERVER_JSON = JSON.stringify({
  name: MCP_SERVER_NAME,
  type: 'http',
  url: MCP_SERVER_URL
})

export const VSCODE_ADD_COMMAND = `code --add-mcp '${VSCODE_SERVER_JSON}'`

const VSCODE_INSTALL_URI = `vscode:mcp/install?${encodeURIComponent(
  VSCODE_SERVER_JSON
)}`

export const VSCODE_INSTALL_URL = `https://vscode.dev/redirect?url=${encodeURIComponent(
  VSCODE_INSTALL_URI
)}`
