import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { expect, test } from 'vitest'

const STARTS_AT_READ =
  /first (?:read|one you read)|\bunread\b|UNREAD_|(?:nobody|no one|never|not) read|(?:until|after|once|when) (?:you|someone) (?:\w+ ){0,3}read|reading \w+ starts/i

const KEEPS = /keep|kept|expir|hours|days|deliver/i

const UPDATE_NOTE = '**Updated on January 2, 2027.**'

const SENTENCE_END = /\n\s*\n|\n(?=\s*(?:[-|#]|import ))|(?<=[.?!:])\s+/

const SOURCES = execFileSync('git', ['ls-files', '-z', '--', 'src'], {
  encoding: 'utf8'
})
  .split('\0')
  .filter(file => /\.(?:js|md)$/.test(file))

const onOneLine = text => text.replace(/\s+/g, ' ').trim()

const saysOldRule = sentence =>
  STARTS_AT_READ.test(onOneLine(sentence)) && KEEPS.test(sentence)

const oldRuleIn = file => {
  const [text] = readFileSync(file, 'utf8').split(UPDATE_NOTE)
  if (!/crawl/i.test(text)) return []
  return text
    .split(SENTENCE_END)
    .filter(saysOldRule)
    .map(sentence => `${file}: ${onOneLine(sentence)}`)
}

test.each([
  'kept until 24 hours after you first read them',
  'A delivery that you answer is a first read when it has every page',
  'If nobody read it, its pages can be up to 28 days old',
  'keeps the results until you read them',
  'The pages are kept until you read them',
  'the first read sets it to 24 hours later',
  '24 hours after you start to\n        read them',
  'the pages last 24 hours from the first one you read',
  'kept for 28&nbsp;days unread',
  'expire {UNREAD_CRAWL_DAYS} days later',
  'If nobody reads them, they expire 28 days later',
  'Reading it starts the 24 hours'
])('"%s" is the old rule', sentence => {
  expect(saysOldRule(sentence)).toBe(true)
})

test.each([
  'kept for 24 hours after the crawl ends, whether you read them or not',
  'Get your free API key and read your first page today',
  'Read it before the crawl expires',
  'a request reads only the first 500'
])('"%s" is not the old rule', sentence => {
  expect(saysOldRule(sentence)).toBe(false)
})

test('no page says that reading a crawl decides how long it is kept', () => {
  expect(SOURCES.flatMap(oldRuleIn)).toEqual([])
})
