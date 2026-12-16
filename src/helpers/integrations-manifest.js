import manifest from '../../data/integrations.json'

export const MANIFEST_MCP_SERVER_URL = manifest.mcpServerUrl

export const HUB_COPY = manifest.hub.copy

export const MANIFEST_CLIENTS = manifest.clients

export const copyFor = id =>
  manifest.clients.find(client => client.id === id).copy

export const {
  oneLiner: LISTING_ONE_LINER,
  intro: LISTING_INTRO,
  capabilities: CAPABILITIES,
  dataAccess: DATA_ACCESS,
  beforeConnecting: BEFORE_CONNECTING
} = manifest.listing
