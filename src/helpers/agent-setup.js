export const MCP_SERVER_URL = 'https://mcp.microlink.io'

export const AGENTS_PATH = '/agents'

export const AGENTS_PAGE_URL = `https://microlink.io${AGENTS_PATH}`

export const CONNECT_INSTRUCTIONS = `add the remote MCP server ${MCP_SERVER_URL} and sign in with a free Microlink account. No API key needed. Steps for each client: ${AGENTS_PAGE_URL}`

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

const VSCODE_INSTALL_URI = `vscode:mcp/install?${encodeURIComponent(
  JSON.stringify({ name: MCP_SERVER_NAME, type: 'http', url: MCP_SERVER_URL })
)}`

export const VSCODE_INSTALL_URL = `https://vscode.dev/redirect?url=${encodeURIComponent(
  VSCODE_INSTALL_URI
)}`
