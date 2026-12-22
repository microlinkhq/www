import { readFileSync } from 'node:fs'
import { describe, expect, test } from 'vitest'
import { parse } from 'yaml'

const EXACT_PATCH_KEY = /^(@?[^@]+)@(\d+\.\d+\.\d+[^\s|]*)$/

const exactPatches = (patchedDependencies, manifest) => {
  const declared = {
    ...manifest.dependencies,
    ...manifest.devDependencies,
    ...manifest.optionalDependencies
  }

  return Object.keys(patchedDependencies)
    .map(key => key.match(EXACT_PATCH_KEY))
    .filter(match => match && match[1] in declared)
    .map(([, name, version]) => ({ name, version, range: declared[name] }))
}

const { patchedDependencies } = parse(
  readFileSync('pnpm-workspace.yaml', 'utf8')
)
const manifest = JSON.parse(readFileSync('package.json', 'utf8'))

describe('patched dependencies', () => {
  test('selects the declared packages patched at an exact version', () => {
    const patches = {
      '@scope/runtime@1.0.0': 'a.patch',
      'dev@2.0.0-beta.1': 'b.patch',
      'optional@3.0.0': 'c.patch',
      'any-version': 'd.patch',
      '@scope/any-version': 'e.patch',
      'ranged@^4.0.0': 'f.patch',
      'wildcard@5.x': 'g.patch',
      'partial@11.0': 'k.patch',
      'either@6.0.0||7.0.0': 'h.patch',
      'between@9.0.0 - 10.0.0': 'j.patch',
      'transitive@8.0.0': 'i.patch'
    }

    const selected = exactPatches(patches, {
      dependencies: {
        '@scope/runtime': '~1.0.0',
        'any-version': '~1.0.0',
        '@scope/any-version': '~1.0.0',
        ranged: '^4.0.0',
        wildcard: '~5.0.0',
        partial: '~11.0.0',
        either: '~6.0.0',
        between: '~9.0.0'
      },
      devDependencies: { dev: '2.0.0-beta.1' },
      optionalDependencies: { optional: '3.0.0' }
    })

    expect(selected.map(({ name }) => name)).toEqual([
      '@scope/runtime',
      'dev',
      'optional'
    ])
  })

  test.each(exactPatches(patchedDependencies, manifest))(
    '$name is pinned to the patched version $version',
    ({ version, range }) => {
      expect(range).toBe(version)
    }
  )
})
