import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, test } from 'vitest'
import { USER_AGENT_TYPES } from '../../../src/components/pages/user-agents/types'

const read = file => fs.readFileSync(path.join(process.cwd(), file), 'utf8')

describe('user agents page description', () => {
  test('the meta description pluralizes the bot and crawler counts', () => {
    const source = read('src/pages/user-agents.js')
    const start = source.indexOf('description={`')
    const end = source.indexOf('Free JSON endpoint, updated weekly.')
    const description = source.slice(start, end)
    expect(start).toBeGreaterThan(-1)
    expect(end).toBeGreaterThan(start)
    expect(description).toContain('AI bots and')
    expect(description).toContain('crawlers')
    expect(description).not.toContain('crawler names')
  })
})

const builtListKeys = () => {
  const source = read('scripts/build-user-agents/index.mjs')
  const body = source.slice(source.indexOf('export const buildUserAgents'))
  const [, returned] = body.match(/return \{([^}]*)\}/)
  return [...returned.matchAll(/^\s*(\w+)\s*[:,]/gm)].map(([, key]) => key)
}

describe('user agents page types', () => {
  test('reads the built keys of the user agents script', () => {
    expect(builtListKeys()).toEqual(['ai', 'crawler', 'updatedAt', 'user'])
  })

  test.each(USER_AGENT_TYPES.map(({ value }) => value))(
    'the build writes a list for the %s tab',
    type => {
      expect(builtListKeys()).toContain(type)
    }
  )
})
