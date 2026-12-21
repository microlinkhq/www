import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { afterEach, describe, expect, test, vi } from 'vitest'

import fetchIntegrations, {
  MANIFEST_URL,
  fetchManifest,
  validateManifest
} from '../../../scripts/fetch-data/providers/fetch-integrations'
import fixture from '../../utils/fixtures/integrations.json'

const clone = () => structuredClone(fixture)

const broken = mutate => {
  const manifest = clone()
  mutate(manifest)
  return () => validateManifest(manifest)
}

const respondWith = response =>
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => response)
  )

afterEach(() => vi.unstubAllGlobals())

describe('integrations manifest validation', () => {
  test('accepts the manifest the microlink repo publishes', () => {
    expect(validateManifest(clone())).toEqual(fixture)
  })

  test('refuses a manifest version this site does not read', () => {
    expect(broken(manifest => (manifest.version = 2))).toThrow(
      /version 2, this site reads 1/
    )
    expect(() => validateManifest(null)).toThrow(/version undefined/)
  })

  test.each(['id', 'label', 'path', 'copy'])(
    'refuses a client without its %s, or with a blank one',
    field => {
      expect(broken(manifest => delete manifest.clients[0][field])).toThrow(
        new RegExp(`clients\\[0\\]\\.${field} is missing`)
      )
      expect(broken(manifest => (manifest.clients[1][field] = ' \n'))).toThrow(
        new RegExp(`clients\\[1\\]\\.${field} is missing`)
      )
    }
  )

  test('refuses a client whose page is not its integrations path', () => {
    expect(
      broken(manifest => (manifest.clients[2].path = '/agents/grok'))
    ).toThrow(/clients\[2\]\.path is \/agents\/grok/)
  })

  test.each([
    ['hub.copy', manifest => delete manifest.hub],
    ['hub.copy', manifest => (manifest.hub.copy = '   ')],
    ['listing.oneLiner', manifest => delete manifest.listing.oneLiner],
    [
      'listing.capabilities[3].name',
      manifest => delete manifest.listing.capabilities[3].name
    ]
  ])('refuses a manifest without %s', (name, mutate) => {
    expect(broken(mutate)).toThrow(`${name} is missing`)
  })

  test.each([
    ['clients', manifest => (manifest.clients = [])],
    ['clients', manifest => delete manifest.clients],
    ['listing.capabilities', manifest => (manifest.listing.capabilities = [])],
    [
      'listing.capabilities',
      manifest => (manifest.listing.capabilities = { name: 'PDF' })
    ],
    ['useCases', manifest => (manifest.useCases = [])],
    ['useCases', manifest => delete manifest.useCases],
    ['useCases', manifest => (manifest.useCases = { text: 'x', href: '/x' })]
  ])(
    'refuses a manifest whose %s is not a list with entries',
    (name, mutate) => {
      expect(broken(mutate)).toThrow(`${name} is empty`)
    }
  )

  test.each(['text', 'href'])(
    'refuses a use case without its %s, or with a blank one',
    field => {
      expect(broken(manifest => delete manifest.useCases[0][field])).toThrow(
        new RegExp(`useCases\\[0\\]\\.${field} is missing`)
      )
      expect(broken(manifest => (manifest.useCases[4][field] = ' '))).toThrow(
        new RegExp(`useCases\\[4\\]\\.${field} is missing`)
      )
    }
  )

  test.each([
    'https://x.com/a',
    'metadata',
    '//x.com/a',
    '/\\x.com/a',
    '/\t/x.com/a',
    '//['
  ])('refuses a use case whose href %j is not a site route', href => {
    expect(broken(manifest => (manifest.useCases[2].href = href))).toThrow(
      `useCases[2].href is ${href}`
    )
  })

  test('refuses a use case whose text repeats an earlier one', () => {
    expect(
      broken(
        manifest => (manifest.useCases[7].text = manifest.useCases[3].text)
      )
    ).toThrow(/useCases\[7\]\.text repeats useCases\[3\]/)
  })

  test('accepts a manifest without the fields this site does not read', () => {
    const manifest = clone()
    delete manifest.mcpServerUrl
    delete manifest.listing.intro
    delete manifest.listing.dataAccess
    delete manifest.listing.beforeConnecting
    manifest.listing.capabilities.forEach(capability => delete capability.text)
    expect(validateManifest(manifest)).toBe(manifest)
  })
})

describe('integrations manifest fetch', () => {
  test('reads and validates the published manifest', async () => {
    respondWith({ ok: true, status: 200, json: async () => clone() })
    await expect(fetchManifest()).resolves.toEqual(fixture)
    expect(fetch).toHaveBeenCalledWith(MANIFEST_URL)
  })

  test('refuses a response that is not ok, before reading its body', async () => {
    const json = vi.fn(async () => clone())
    respondWith({ ok: false, status: 404, json })
    await expect(fetchManifest()).rejects.toThrow(/HTTP 404/)
    expect(json).not.toHaveBeenCalled()
  })
})

describe('integrations manifest cache', () => {
  const cachedAt = async contents => {
    const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'integrations-'))
    const dist = path.join(dir, 'integrations.json')
    if (contents !== undefined) await fs.writeFile(dist, contents)
    return dist
  }

  const readCache = async dist => JSON.parse(await fs.readFile(dist, 'utf8'))

  test('keeps a cached manifest this site still reads, without fetching', async () => {
    respondWith({ ok: true, status: 200, json: async () => clone() })
    const dist = await cachedAt(JSON.stringify(fixture))
    await fetchIntegrations({ dist })
    expect(fetch).not.toHaveBeenCalled()
    expect(await readCache(dist)).toEqual(fixture)
  })

  test.each([
    [
      'fetched before useCases existed',
      () => {
        const { useCases, ...manifest } = clone()
        return JSON.stringify(manifest)
      }
    ],
    ['not JSON', () => '{"version": 1,'],
    ['missing', () => undefined]
  ])('fetches again over a cached manifest %s', async (_, contents) => {
    respondWith({ ok: true, status: 200, json: async () => clone() })
    const dist = await cachedAt(contents())
    await fetchIntegrations({ dist })
    expect(fetch).toHaveBeenCalledWith(MANIFEST_URL)
    expect(await readCache(dist)).toEqual(fixture)
  })
})
