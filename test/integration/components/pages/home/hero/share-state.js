import { describe, expect, test } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'

const heroFile = name =>
  fs.readFileSync(
    path.join(process.cwd(), 'src/components/pages/home/hero', name),
    'utf8'
  )

describe('hero share link wiring', () => {
  test('the hero reads and writes share links from the share-state module', () => {
    const hero = heroFile('index.js')
    const attract = heroFile('use-attract-cycle.js')
    const requests = heroFile('requests.js')
    expect(hero).toContain(
      "import { readSharedState, writeSharedState } from './share-state'"
    )
    expect(attract).toContain("import { readSharedState } from './share-state'")
    expect(requests).not.toContain('readSharedState')
    expect(requests).not.toContain('writeSharedState')
  })
})
