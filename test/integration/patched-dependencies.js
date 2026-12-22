import { describe, expect, test } from 'vitest'
import fs from 'fs'
import path from 'path'

const read = file => fs.readFileSync(path.join(process.cwd(), file), 'utf8')

const { dependencies, devDependencies } = JSON.parse(read('package.json'))

const patched = [
  ...read('pnpm-workspace.yaml').matchAll(/^ {2}'?(@?[^@\s']+)@([^:']+)'?:/gm)
].map(([, name, version]) => ({ name, version }))

describe('patched dependencies', () => {
  test('are found in pnpm-workspace.yaml', () => {
    expect(patched.length).toBeGreaterThan(0)
  })

  test.each(patched)(
    '$name is pinned to the patched version $version',
    ({ name, version }) => {
      expect({ ...dependencies, ...devDependencies }[name]).toBe(version)
    }
  )
})
