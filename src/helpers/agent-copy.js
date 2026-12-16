import { VERIFY_PROMPT, VERIFY_URL } from './agent-clients'
import { INTEGRATIONS_PATH, MCP_SERVER_URL, SITE_ORIGIN } from './agent-setup'
import {
  BEFORE_CONNECTING,
  CAPABILITIES,
  DATA_ACCESS,
  LISTING_INTRO
} from './mcp-listing'

const MCP_DOCS_URL = `${SITE_ORIGIN}/docs/api/getting-started/mcp`
const INTEGRATIONS_URL = `${SITE_ORIGIN}${INTEGRATIONS_PATH}`

const PARAGRAPH = '\n\n'

const unbold = text => text.replace(/\*\*/g, '')

export const blockText = block => (block.code ? block.code : unbold(block))

const clientBlocks = client => {
  const blocks = client.agent.map(blockText)
  return client.notes.length
    ? [...blocks, client.notes.map(unbold).join(' ')]
    : blocks
}

const inlineSteps = client => clientBlocks(client).join(' ')

const setupStep = clients => {
  if (clients.length === 1) return clientBlocks(clients[0]).join(PARAGRAPH)
  return [
    'Work out which client you are running in, then follow its steps. If you cannot tell, ask the person.',
    clients
      .map(client => `- ${client.label}: ${inlineSteps(client)}`)
      .concat(
        `- Any other MCP client: add ${MCP_SERVER_URL} as a remote MCP server (Streamable HTTP) and sign in to Microlink when it asks.`
      )
      .join('\n')
  ].join(PARAGRAPH)
}

const section = (title, lines) => `${title}:${PARAGRAPH}${lines.join('\n')}`

export const agentCopy = ({ clients, url }) =>
  [
    `You are reading ${url}.`,
    `Microlink lets agents use the web. ${LISTING_INTRO}`,
    `It runs as a remote MCP server at ${MCP_SERVER_URL} and signs in with OAuth, so never ask for an API key. Ask the person before approving access or creating an account on their behalf, and never enter their credentials for them.`,
    'Set it up:',
    `1. ${setupStep(clients)}`,
    `2. Check it: call \`microlink_screenshot\` on ${VERIFY_URL}. If no \`microlink_\` tools are available, stop and tell the person what is missing. Do not carry on as if the tools were there.`,
    `3. Tell the person Microlink is ready and suggest a first request, such as "${VERIFY_PROMPT}".`,
    section(
      'What it can do',
      CAPABILITIES.map(({ name, text }) => `- ${name}: ${text}`)
    ),
    section(
      'What it can access',
      DATA_ACCESS.map(sentence => `- ${sentence}`)
    ),
    `What the person needs: ${BEFORE_CONNECTING}`,
    section('Reference', [
      `- MCP endpoint: ${MCP_SERVER_URL} (Streamable HTTP, OAuth)`,
      `- Docs: ${MCP_DOCS_URL}`,
      `- Every client: ${INTEGRATIONS_URL}`
    ])
  ].join(PARAGRAPH)
