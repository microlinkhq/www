import { describe, expect, test, vi } from 'vitest'

import { AGENT_CLIENTS } from '../../../src/helpers/agent-clients'
import {
  HUB_COPY,
  LISTING_ONE_LINER,
  assertSameClients,
  copyFor
} from '../../../src/helpers/integrations-manifest'

describe('integrations manifest', () => {
  test('each client copy is written for its own page and never asks for an API key', () => {
    AGENT_CLIENTS.forEach(({ id }) => {
      const copy = copyFor(id)
      expect(
        copy.startsWith(
          `You are reading https://microlink.io/integrations/${id}.`
        ),
        id
      ).toBe(true)
      expect(copy, id).toContain('never ask for an API key')
      expect(copy, id).not.toMatch(/npx|MICROLINK_API_KEY/)
    })
  })

  test('a client the manifest does not carry fails by name', () => {
    expect(() => copyFor('cursor')).toThrow(
      'data/integrations.json has no copy for cursor'
    )
  })

  test('a manifest whose clients differ from the site in id, label, path, order or count fails the build', () => {
    const site = AGENT_CLIENTS.map(({ id, label, path }) => ({
      id,
      label,
      path
    }))
    expect(() => assertSameClients(site, AGENT_CLIENTS)).not.toThrow()
    const variants = [
      site.map((client, index) =>
        index ? client : { ...client, id: 'cursor' }
      ),
      site.map((client, index) =>
        index ? client : { ...client, label: 'Claude.ai' }
      ),
      site.map((client, index) =>
        index ? client : { ...client, path: '/agents/claude' }
      ),
      [site[1], site[0], ...site.slice(2)],
      site.slice(1),
      [...site, { id: 'cursor', label: 'Cursor', path: '/integrations/cursor' }]
    ]
    variants.forEach(published => {
      expect(() => assertSameClients(published, AGENT_CLIENTS)).toThrow(
        /^data\/integrations\.json lists .+, the site lists claude \(Claude, \/integrations\/claude\).+\. Run npm run clean:data so the next start fetches it again\.$/
      )
    })
  })

  test('loading a manifest that drops a client fails before any page renders', async () => {
    vi.resetModules()
    vi.doMock('../../../data/integrations.json', async importOriginal => {
      const { default: manifest } = await importOriginal()
      return {
        default: { ...manifest, clients: manifest.clients.slice(1) }
      }
    })
    await expect(
      import('../../../src/helpers/integrations-manifest')
    ).rejects.toThrow(/^data\/integrations\.json lists chatgpt/)
    vi.doUnmock('../../../data/integrations.json')
    vi.resetModules()
  })

  test('the hub copy covers every client and a fallback for any other', () => {
    expect(
      HUB_COPY.startsWith('You are reading https://microlink.io/integrations.')
    ).toBe(true)
    AGENT_CLIENTS.forEach(({ label }) => {
      expect(HUB_COPY, label).toContain(`- ${label}: `)
    })
    expect(HUB_COPY).toContain('- Any other MCP client: ')
  })

  test('the listing one-liner completes "Let <client> use the web:"', () => {
    expect(LISTING_ONE_LINER).toMatch(/^[a-z].*\.$/)
  })
})
