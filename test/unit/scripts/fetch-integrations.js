import { describe, expect, test } from 'vitest'

import { validateManifest } from '../../../scripts/fetch-data/providers/fetch-integrations'
import fixture from '../../utils/fixtures/integrations.json'

const clone = () => structuredClone(fixture)

const broken = mutate => {
  const manifest = clone()
  mutate(manifest)
  return () => validateManifest(manifest)
}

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

  test('refuses a client without its copy, label or page path', () => {
    expect(broken(manifest => delete manifest.clients[0].copy)).toThrow(
      /clients\[0\]\.copy is missing/
    )
    expect(broken(manifest => (manifest.clients[1].label = ''))).toThrow(
      /clients\[1\]\.label is missing/
    )
    expect(
      broken(manifest => (manifest.clients[2].path = '/agents/grok'))
    ).toThrow(/clients\[2\]\.path is \/agents\/grok/)
  })

  test('refuses a manifest with no clients, no hub copy, no server or a partial listing', () => {
    expect(broken(manifest => (manifest.clients = []))).toThrow(
      /clients is empty/
    )
    expect(broken(manifest => delete manifest.hub)).toThrow(
      /hub\.copy is missing/
    )
    expect(broken(manifest => delete manifest.mcpServerUrl)).toThrow(
      /mcpServerUrl is missing/
    )
    expect(broken(manifest => delete manifest.listing.capabilities)).toThrow(
      /listing is incomplete/
    )
  })
})
