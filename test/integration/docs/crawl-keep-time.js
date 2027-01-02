import { globSync, readFileSync } from 'node:fs'
import { expect, test } from 'vitest'

const OLD_RULE =
  /(?:after|until|from)[^.\n]{0,40}first (?:read|one you read)|a first read\b|(?:nobody|never|not) read[^.\n]{0,60}\bdays\b|UNREAD_CRAWL/i

const UPDATE_NOTE = /\*\*Updated on January 2, 2027\.\*\*.*/

const files = globSync('src/**/*.{js,md}').filter(file =>
  /crawl/i.test(readFileSync(file, 'utf8'))
)

test.each([
  'kept until 24 hours after you first read them',
  'A delivery that you answer is a first read when it has every page',
  'If nobody read it, its pages can be up to 28 days old',
  'the pages last 24 hours from the first one you read'
])('the old rule is found in "%s"', sentence => {
  expect(sentence).toMatch(OLD_RULE)
})

test('no page says that a crawl is kept from its first read', () => {
  expect(files.length).toBeGreaterThan(10)
  const stale = files.filter(file =>
    OLD_RULE.test(readFileSync(file, 'utf8').replace(UPDATE_NOTE, ''))
  )
  expect(stale).toEqual([])
})
