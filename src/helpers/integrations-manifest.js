import manifest from '../../data/integrations.json'

export const HUB_COPY = manifest.hub.copy

export const copyFor = id => {
  const client = manifest.clients.find(entry => entry.id === id)
  if (!client) throw new Error(`data/integrations.json has no copy for ${id}`)
  return client.copy
}

export const { oneLiner: LISTING_ONE_LINER, capabilities: CAPABILITIES } =
  manifest.listing
