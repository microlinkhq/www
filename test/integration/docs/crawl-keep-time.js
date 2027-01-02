import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { expect, test } from 'vitest'

const STARTS_AT_READ = new RegExp(
  [
    String.raw`first (?:time you )?reads?\b`,
    'first one you read',
    String.raw`unread(?:\b|_)`,
    String.raw`\b(?:nobody|no one|never|not) (?:(?:has|been|yet) )?reads?\b`,
    String.raw`(?:until|after|once|when) (?:you(?:['’]ve)?|someone|(?:it|they|the pages) (?:is|are|has been|have been)) (?:(?:start|to|have|has) )*reads?\b`,
    String.raw`(?:until|after) reading (?:it|them)`,
    String.raw`reading (?:it|them) starts`
  ].join('|'),
  'i'
)

const KEEPS = /keep|kept|expir|hours|days|deliver/i

const UPDATE_NOTE = /\*\*Updated on January 2, 2027\.\*\*.*/

const SENTENCE_END = /\n\s*\n|\n(?=\s*(?:[-|#]|import ))|(?<=[.?!:])\s+/

const BOLD = /\*\*/g

const SPACING = /(?:\s|&nbsp;|\{' '\})+/g

const SOURCES = execFileSync('git', ['ls-files', '-z', '--', 'src'], {
  encoding: 'utf8'
})
  .split('\0')
  .filter(Boolean)

const onOneLine = text => text.replace(BOLD, '').replace(SPACING, ' ').trim()

const saysOldRule = sentence =>
  STARTS_AT_READ.test(onOneLine(sentence)) && KEEPS.test(sentence)

const oldRuleInText = text => {
  const current = text.replace(UPDATE_NOTE, '')
  if (!/crawl/i.test(current)) return []
  return current.split(SENTENCE_END).filter(saysOldRule).map(onOneLine)
}

const oldRuleIn = file =>
  oldRuleInText(readFileSync(file, 'utf8')).map(
    sentence => `${file}: ${sentence}`
  )

test.each([
  'keeps the results until you read them',
  'kept until someone reads them',
  'they expire once you read them',
  '24 hours after you start to\n        read them',
  'when you read it, 24 hours are left',
  'kept until it is read',
  'kept until they are read',
  'kept until you have read them',
  'kept until someone has read them',
  "kept until you've read them",
  'kept until you’ve read them',
  'kept until it has been read',
  'kept until the pages have been read',
  'A crawl that has not been read is kept',
  'A crawl not yet read is kept',
  'A delivery that you answer is a first read when it has every page',
  'the first time you read them sets the 24 hours',
  '24 hours start as it first reads them',
  'the pages last 24 hours from the first one you read',
  'kept for 28&nbsp;days unread',
  'expire {UNREAD_CRAWL_DAYS} days later',
  'If nobody reads them, they expire 28 days later',
  'If no one reads them, they expire 28 days later',
  'A crawl you never read is kept',
  'A crawl you have not read is kept',
  'Pages nobody has read are kept',
  'Kept until someone reads them',
  '28 days if nobody reads them',
  'pages are kept until reading it has ended',
  'they expire 24 hours after reading them',
  'Reading it starts the 24 hours',
  'Reading them starts the 24 hours',
  'kept until you first&nbsp;read them',
  "the pages are kept after you{' '}\n read them",
  'kept until you **first** read them'
])('"%s" is the old rule', sentence => {
  expect(saysOldRule(sentence)).toBe(true)
})

test.each([
  'kept for 24 hours after the crawl ends, whether you read them or not',
  'Get your free API key and read your first page today',
  'Read it before the crawl expires',
  'a request reads only the first 500',
  'When it cannot read a sitemap, the crawl keeps following links',
  'When you are ready, upgrade to keep crawls longer',
  'The first ready page is delivered right away',
  'It is not ready for days',
  'An unreadable page is kept out of the crawl',
  'When you want to read them again, they are kept',
  'Keep your key at hand until you ready the crawl',
  'It does not even read the sitemap, and keeps following links',
  'Reading a sitemap starts the crawl, which is kept'
])('"%s" is not the old rule', sentence => {
  expect(saysOldRule(sentence)).toBe(false)
})

test('only the update note of a post may state the old rule', () => {
  const post = [
    'About a crawl.',
    '**Updated on January 2, 2027.** Pages were kept until you read them.',
    'Pages are kept until you read them.'
  ].join('\n\n')
  expect(oldRuleInText(post)).toEqual(['Pages are kept until you read them.'])
})

test('no page says that reading a crawl decides how long it is kept', () => {
  expect(SOURCES.flatMap(oldRuleIn)).toEqual([])
})
