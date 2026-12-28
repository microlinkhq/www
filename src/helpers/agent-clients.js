import { integrationPath } from './agent-setup'

export const CURSOR_LOGO = '/images/agents/cursor.svg'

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
    summary: 'Custom MCP server'
  },
  {
    id: 'gemini',
    label: 'Gemini',
    domain: 'gemini.google.com',
    covers: 'Gemini on the web and the Gemini mobile apps',
    summary: 'Custom app, on the web'
  },
  {
    id: 'muse',
    label: 'Muse',
    domain: 'muse.ai',
    covers: 'Meta Muse on the web and the Muse mobile apps',
    summary: 'Muse adds it in a chat'
  },
  {
    id: 'grok',
    label: 'Grok',
    domain: 'grok.com',
    logo: '/images/agents/grok.svg',
    covers: 'Grok on the web and the apps, and Grok Bot',
    summary: 'Ask Grok Bot or add a URL'
  },
  {
    id: 'perplexity',
    label: 'Perplexity',
    domain: 'perplexity.ai',
    covers: 'Perplexity on the web and the Mac app',
    summary: 'Custom remote connector'
  },
  {
    id: 'mistral',
    label: 'Mistral',
    domain: 'mistral.ai',
    covers: 'Mistral Vibe, formerly Le Chat, on the web',
    summary: 'Custom MCP connector'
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
