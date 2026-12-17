import { integrationPath } from './agent-setup'

const GROK_LOGO = '/images/agents/grok.svg'

export const AGENT_CLIENTS = [
  {
    id: 'claude',
    label: 'Claude',
    domain: 'claude.ai',
    covers: 'claude.ai, Claude Desktop and the Claude mobile apps',
    summary: 'One link, then sign in'
  },
  {
    id: 'chatgpt',
    label: 'ChatGPT',
    domain: 'chatgpt.com',
    covers: 'ChatGPT on the web',
    summary: 'Custom MCP server, on the web'
  },
  {
    id: 'grok',
    label: 'Grok',
    domain: 'grok.com',
    logo: GROK_LOGO,
    covers: 'Grok on the web',
    summary: 'Custom connector, on the web'
  },
  {
    id: 'grok-bot',
    label: 'Grok Bot',
    domain: 'grok.com',
    logo: GROK_LOGO,
    covers: 'Grok Bot on desktop, phone, Slack and Teams',
    summary: 'Ask the Bot to add it'
  },
  {
    id: 'perplexity',
    label: 'Perplexity',
    domain: 'perplexity.ai',
    covers: 'Perplexity on the web and the Mac app',
    summary: 'Custom remote connector'
  },
  {
    id: 'manus',
    label: 'Manus',
    domain: 'manus.im',
    covers: 'Manus on the web',
    summary: 'Custom MCP server by URL'
  },
  {
    id: 'hermes',
    label: 'Hermes',
    domain: 'hermesagent.com',
    covers: 'Hermes in every session',
    summary: 'One prompt, then sign in'
  },
  {
    id: 'openclaw',
    label: 'OpenClaw',
    domain: 'openclaw.ai',
    covers: 'OpenClaw on your machine',
    summary: 'One prompt, then sign in'
  }
].map(client => ({ ...client, path: integrationPath(client.id) }))

export const clientById = id => AGENT_CLIENTS.find(client => client.id === id)
