import manifest from '../../data/integrations.json'
import { AGENT_CLIENTS } from './agent-clients'

const clientKeys = clients =>
  clients.map(({ id, label, path }) => `${id} (${label}, ${path})`).join(', ')

export const assertSameClients = (published, listed) => {
  if (clientKeys(published) !== clientKeys(listed)) {
    throw new Error(
      `data/integrations.json lists ${clientKeys(
        published
      )}, the site lists ${clientKeys(
        listed
      )}. Run npm run clean:data so the next start fetches it again.`
    )
  }
}

assertSameClients(manifest.clients, AGENT_CLIENTS)

export const HUB_COPY = manifest.hub.copy

export const copyFor = id => {
  const client = manifest.clients.find(entry => entry.id === id)
  if (!client) throw new Error(`data/integrations.json has no copy for ${id}`)
  return client.copy
}

export const { oneLiner: LISTING_ONE_LINER, capabilities: CAPABILITIES } =
  manifest.listing

export const USE_CASES = manifest.useCases
