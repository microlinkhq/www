import { createRequire } from 'node:module'
import { afterEach, describe, expect, it, vi } from 'vitest'

const require = createRequire(import.meta.url)
const createProvider = require('../../../scripts/fetch-data/create-provider')
const fetchOss = require('../../../scripts/fetch-data/providers/fetch-oss')

const repo = props => ({
  name: 'browserless',
  full_name: 'microlinkhq/browserless',
  description: 'A browser driver',
  language: 'JavaScript',
  license: { spdx_id: 'MIT' },
  open_issues: 1,
  size: 10,
  stargazers_count: 100,
  html_url: 'https://github.com/microlinkhq/browserless',
  fork: false,
  ...props
})

const mapRepos = async repos => {
  const fromUrl = vi.spyOn(createProvider, 'fromUrl').mockResolvedValue()
  await fetchOss()
  return fromUrl.mock.calls[0][1].mapper(repos)
}

describe('fetch-oss', () => {
  afterEach(() => vi.restoreAllMocks())

  it('drops forks and repositories without language or description', async () => {
    const repos = await mapRepos([
      repo(),
      repo({ name: 'fork', fork: true }),
      repo({ name: 'no-language', language: null }),
      repo({ name: 'no-description', description: null })
    ])

    expect(repos).toEqual([
      {
        description: 'A browser driver',
        issues: 1,
        language: 'JavaScript',
        license: 'MIT',
        name: 'browserless',
        size: 10,
        slug: 'microlinkhq/browserless',
        stars: 100,
        url: 'https://github.com/microlinkhq/browserless'
      }
    ])
  })
})
