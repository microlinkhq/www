import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'
import { describe, expect, test } from 'vitest'

const require = createRequire(import.meta.url)
const PROVIDERS_DIR = path.resolve('scripts/fetch-data/providers')

const keyed = fs
  .readdirSync(PROVIDERS_DIR)
  .filter(file =>
    fs
      .readFileSync(path.join(PROVIDERS_DIR, file), 'utf8')
      .includes("require('microlink.io')")
  )

const runsBefore = file =>
  (require(path.join(PROVIDERS_DIR, file)).after ?? []).flatMap(previous => [
    previous,
    ...runsBefore(previous)
  ])

describe('providers that call the API with the build key', () => {
  test('never run at the same time, so one limit covers the build', () => {
    expect(keyed.length).toBeGreaterThan(1)
    const overlapping = keyed.flatMap((file, index) =>
      keyed
        .slice(index + 1)
        .filter(
          other =>
            !runsBefore(file).includes(other) &&
            !runsBefore(other).includes(file)
        )
        .map(other => `${file} and ${other}`)
    )
    expect(overlapping).toEqual([])
  })
})
