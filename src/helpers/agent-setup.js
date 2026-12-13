import { FREE_PLAN_REQUESTS_PER_DAY } from 'helpers/free-tier'

export const MCP_INSTALL_COMMAND =
  'claude mcp add --transport stdio microlink -- npx -y @microlink/mcp'

export const CLAUDE_CODE_USER_INSTALL_COMMAND =
  'claude mcp add --scope user --transport stdio microlink -- npx -y @microlink/mcp'

export const CODEX_INSTALL_COMMAND =
  'codex mcp add microlink -- npx -y @microlink/mcp'

export const MCP_CONFIG_JSON = `{
  "mcpServers": {
    "microlink": {
      "command": "npx",
      "args": ["-y", "@microlink/mcp"]
    }
  }
}`

export const SKILL_INSTALL_COMMAND =
  'npx skills add https://github.com/microlinkhq/skills --skill microlink-api'

const PROMPT_TAIL = `Sign up for a free API key at https://dashboard.microlink.io/signup?cta=mcp:setup (${FREE_PLAN_REQUESTS_PER_DAY}\u00a0requests/day, proxy, headers and ttl included). You can read the docs at https://microlink.io/docs/api/getting-started/mcp (source: https://github.com/microlinkhq/microlink/tree/master/packages/mcp). Then use Microlink MCP when you need screenshots, PDFs, markdown, metadata, or scraping from any URL.`

export const commandPrompt = command =>
  `Install the Microlink MCP server. Run \`${command}\`. ${PROMPT_TAIL}`

export const configPrompt = where =>
  `Install the Microlink MCP server. ${where}

${MCP_CONFIG_JSON}

${PROMPT_TAIL}`

export const AGENT_SETUP_PROMPT = configPrompt(
  'Add this to your MCP client config.'
)
