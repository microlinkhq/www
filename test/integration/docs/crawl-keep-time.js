import { globSync, readFileSync } from 'node:fs'
import { expect, test } from 'vitest'

import { CRAWL_PAGE } from '../../utils/crawl-docs'

const OLD_RULE =
  /\b(?:first|start to) read\b|first one you read|(?:nobody|not) read[^.]{0,60}\bdays\b|UNREAD_CRAWL/i

const UPDATE_NOTE = /\*\*Updated on January 2, 2027\.\*\*.*/

const saysOldRule = text =>
  OLD_RULE.test(text.replace(UPDATE_NOTE, '').replace(/\s+/g, ' '))

const files = globSync('src/**/*.{js,md}').filter(file =>
  /crawl/i.test(readFileSync(file, 'utf8'))
)

test.each([
  'kept until 24 hours after you first read them',
  'the first read sets it to 24 hours later',
  '24 hours\n        after you start to read them',
  'the pages last 24 hours from the first one you read',
  'If nobody read it, its pages can be up to 28 days old',
  'A crawl you have not read is kept for 28 days',
  'expire {UNREAD_CRAWL_DAYS} days later'
])('the old rule is found in "%s"', sentence => {
  expect(saysOldRule(sentence)).toBe(true)
})

test('the dated note of a post can tell the old rule', () => {
  const note =
    '**Updated on January 2, 2027.** They were kept from your first read.'
  expect(saysOldRule(note)).toBe(false)
  expect(saysOldRule(`${note}\nKept from your first read.`)).toBe(true)
})

test('no page says that a crawl is kept from its first read', () => {
  expect(files).toContain(CRAWL_PAGE)
  const stale = files.filter(file => saysOldRule(readFileSync(file, 'utf8')))
  expect(stale).toEqual([])
})
