import fs from 'node:fs/promises'
import { readdirSync } from 'node:fs'
import { createRequire } from 'node:module'
import os from 'node:os'
import path from 'node:path'
import { afterEach, describe, expect, test, vi } from 'vitest'

import { SKILLS_CONTENT_DIR } from '../../../../../scripts/fetch-data/page-exists'
import fetchIntegrations, {
  MANIFEST_URL,
  after
} from '../../../../../scripts/fetch-data/providers/fetch-integrations'
import fixture from '../../../../utils/fixtures/integrations.json'

const clone = () => structuredClone(fixture)

const withMissingPage = () => {
  const manifest = clone()
  manifest.useCases[5].href = '/no-such-use-case-page'
  return manifest
}

const withoutUseCases = () => {
  const { useCases, ...manifest } = clone()
  return manifest
}

const publish = manifest =>
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => ({ ok: true, status: 200, json: async () => manifest }))
  )

const cachedAt = async contents => {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'integrations-'))
  const dist = path.join(dir, 'integrations.json')
  if (contents !== undefined) await fs.writeFile(dist, contents)
  return dist
}

const readCache = async dist => JSON.parse(await fs.readFile(dist, 'utf8'))

afterEach(() => vi.unstubAllGlobals())

describe('integrations manifest cache', () => {
  test('keeps a cached manifest this site still reads, without fetching', async () => {
    publish(clone())
    const dist = await cachedAt(JSON.stringify(fixture))
    await fetchIntegrations({ dist })
    expect(fetch).not.toHaveBeenCalled()
    expect(await readCache(dist)).toEqual(fixture)
  })

  test.each([
    ['fetched before useCases existed', JSON.stringify(withoutUseCases())],
    [
      'linking a page this site no longer has',
      JSON.stringify(withMissingPage())
    ],
    ['not JSON', '{"version": 1,'],
    ['missing', undefined]
  ])('fetches again over a cached manifest %s', async (_, contents) => {
    publish(clone())
    const dist = await cachedAt(contents)
    await fetchIntegrations({ dist })
    expect(fetch).toHaveBeenCalledWith(MANIFEST_URL)
    expect(await readCache(dist)).toEqual(fixture)
  })

  test.each([
    ['/features/scraping', '/scraping'],
    ['/features/scraping/', '/scraping'],
    ['/features/%73craping', '/scraping'],
    ['/features/scraping?ref=mcp#faq', '/scraping?ref=mcp#faq']
  ])(
    'links a use case at %s to the new address of the page',
    async (href, moved) => {
      const manifest = clone()
      manifest.useCases[5].href = href
      publish(manifest)
      const dist = await cachedAt(undefined)
      await fetchIntegrations({ dist })
      expect((await readCache(dist)).useCases[5].href).toBe(moved)
    }
  )

  test('follows only a redirect marked as permanent', async () => {
    const manifest = clone()
    manifest.useCases[5].href = '/scroll'
    publish(manifest)
    const dist = await cachedAt(undefined)
    await expect(fetchIntegrations({ dist })).rejects.toThrow(
      'useCases[5].href /scroll has no page'
    )
  })

  test('refuses a published use case whose page this site does not have, and keeps the cache', async () => {
    publish(withMissingPage())
    const stale = JSON.stringify(withoutUseCases())
    const dist = await cachedAt(stale)
    await expect(fetchIntegrations({ dist })).rejects.toThrow(
      'useCases[5].href /no-such-use-case-page has no page'
    )
    expect(await fs.readFile(dist, 'utf8')).toBe(stale)
  })
})

const require = createRequire(import.meta.url)
const PROVIDERS_DIR = path.resolve('scripts/fetch-data/providers')
const PAGE_SOURCE_DIRS = ['src/pages', 'src/content', SKILLS_CONTENT_DIR].map(
  dir => path.resolve(dir)
)

const writesPageSource = providerPath =>
  [require(path.join(PROVIDERS_DIR, providerPath)).dist]
    .flat()
    .some(dist =>
      PAGE_SOURCE_DIRS.some(
        dir => dist === dir || dist.startsWith(`${dir}${path.sep}`)
      )
    )

describe('integrations provider order', () => {
  test('waits for every provider that writes the pages its use cases link', () => {
    const writers = readdirSync(PROVIDERS_DIR).filter(writesPageSource)
    expect(writers).not.toEqual([])
    expect([...after].sort()).toEqual(writers.sort())
  })
})
