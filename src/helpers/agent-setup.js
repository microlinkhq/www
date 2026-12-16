export const MCP_SERVER_URL = 'https://mcp.microlink.io'

export const SITE_HOST = 'microlink.io'

export const SITE_ORIGIN = `https://${SITE_HOST}`

export const INTEGRATIONS_PATH = '/integrations'

export const integrationPath = id => `${INTEGRATIONS_PATH}/${id}`

export const setupPrompt = (path = INTEGRATIONS_PATH) =>
  `Set up Microlink from ${SITE_HOST}${path}`

export const SETUP_PROMPT = setupPrompt()

export const CONNECT_INSTRUCTIONS = `set it up from ${SITE_HOST}${INTEGRATIONS_PATH} first.`
