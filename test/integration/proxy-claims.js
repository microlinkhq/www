import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import { expect, test } from 'vitest'

const DATED_RECORDS = [
  'src/content/blog/',
  'src/content/changelog/',
  'src/content/fragments/changelog.md'
]

const PAID_ONLY = [
  /\bprox(?:y|ies)\b[^.]{0,90}\b(?:is|are) (?:a )?Pro (?:capability|parameters?)/i,
  /\bprox(?:y|ies|ied)\b[^.]{0,60}\b(?:included|automatically|available|ships|part of|works)\b[^.]{0,20}\b(?:on|with|of) (?:any |every )?Pro\b/i,
  /\bproxy\.location\b[^.]{0,90}\bon any Pro plan/i,
  /\bresidential routing\b[^.]{0,30}\bon (?:any |Microlink )?Pro\b/i,
  /\bOn (?:a )?Pro(?: plan)?, (?:you do not retry|a named block|the API quietly)/i,
  /\bPro\s*(?:plans?|\]\([^)]*\))\s*(?:\]\([^)]*\)\s*)?(?:include|includes)\b[^.]{0,30}\bproxy\b/i,
  /\bproxy\b[^.]{0,60}\b(?:requires? a paid plan|comes with all of the paid)/i,
  /\bproxy resolution\b[^.]{0,30}\b(?:for|on) any \[?(?:pro plan|PRO plan)/i,
  /\bproxy` (?:parameter )?(?:used without|requires)\b[^|]{0,40}\bPRO\b/i,
  /microlink: '(?:Managed|Included) on Pro'/,
  /\b(?:proxy, )?headers,? and (?:proxy|ttl) (?:are Pro parameters|on Pro)/i,
  /\bproxy, headers,? and ttl on Pro\b/i,
  /\bEPROXYNEEDED\b[^.]{0,40}\bon every plan/i,
  /\bBypassing this restriction requires Microlink's PRO plan/i
]

const REJECTED_OPTION = /\bproxy: ?true\b|\bproxy=true\b|\bproxy true\b/

const toProse = source =>
  source
    .replace(/<ProBadge\s*\/>/g, 'PRO')
    .replace(/<ProxyHeadersTtlLinks[^>]*\/>/g, 'proxy, headers, and ttl')
    .replace(/<\/?[A-Za-z][^>]*>/g, '')
    .replace(/\{' '\}/g, ' ')
    .replace(/\*\*/g, '')
    .replace(/\s+/g, ' ')

const SOURCES = execFileSync('git', ['ls-files', '-z', '--', 'src'], {
  encoding: 'utf8'
})
  .split('\0')
  .filter(file => /\.(jsx?|md)$/.test(file))
  .filter(file => !DATED_RECORDS.some(record => file.startsWith(record)))
  .map(file => ({ file, prose: toProse(fs.readFileSync(file, 'utf8')) }))

const matchesOf = patterns =>
  SOURCES.flatMap(({ file, prose }) =>
    patterns.flatMap(pattern => {
      const match = prose.match(pattern)
      return match ? [`${file}: ${match[0]}`] : []
    })
  )

test('the proxy is never described as limited to paid plans', () => {
  expect(matchesOf(PAID_ONLY)).toEqual([])
})

test('no page uses proxy: true, which the API rejects', () => {
  expect(matchesOf([REJECTED_OPTION])).toEqual([])
})
