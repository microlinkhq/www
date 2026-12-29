import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { execFileSync } from 'node:child_process'
import { afterAll, beforeAll, describe, expect, test } from 'vitest'

import { codeFences, read } from '../../utils/mql-examples'
import { PARAMETER_PAGE } from '../../utils/sitemap-docs'

const REQUESTS_STUB = `import json, os

answers = json.loads(os.environ["ANSWERS"])

class Response:
    def __init__(self, sitemap):
        self.sitemap = sitemap

    def raise_for_status(self):
        pass

    def json(self):
        return {"data": {"sitemap": self.sitemap}}

def get(url, params):
    with open(os.environ["CALLS"], "a") as calls:
        calls.write(json.dumps(params) + "\\n")
    return Response(answers.pop(0))
`

const loop = codeFences(read(PARAMETER_PAGE)).find(code =>
  code.includes('import requests')
)

const answer = ({ total, pages = 1, cursor = null, errors = [] }) => ({
  total,
  pages: Array.from({ length: pages }, (_, index) => ({ url: `${index}` })),
  cursor,
  errors
})

const wordsOf = code => `what ${code.toLowerCase()} means`

const failure = (code, url = 'https://example.com/a.xml') => ({
  url,
  code,
  message: wordsOf(code)
})

let directory

const run = answers => {
  const calls = join(directory, 'calls')
  writeFileSync(calls, '')
  const output = execFileSync('python3', ['-c', loop], {
    cwd: directory,
    encoding: 'utf8',
    env: { ...process.env, ANSWERS: JSON.stringify(answers), CALLS: calls }
  })
  const sent = readFileSync(calls, 'utf8').trim().split('\n').map(JSON.parse)
  return {
    lines: output.trim().split('\n'),
    sent: sent.map(params => ({
      cursor: params['sitemap.cursor'],
      force: params.force
    }))
  }
}

const first = { cursor: undefined, force: undefined }

describe('the Python loop of the sitemap parameter page', () => {
  beforeAll(() => {
    directory = mkdtempSync(join(tmpdir(), 'sitemap-loop-'))
    writeFileSync(join(directory, 'requests.py'), REQUESTS_STUB)
  })

  afterAll(() => rmSync(directory, { recursive: true, force: true }))

  test('follows the cursor to the end and keeps one of each error', () => {
    const errors = [
      failure('ESTATUS'),
      failure('EINVALXML'),
      failure('ESTATUS', 'https://example.com/b.xml')
    ]
    const { lines, sent } = run([
      answer({ total: 2, cursor: 'a', errors }),
      answer({ total: 2, errors })
    ])
    expect(sent).toEqual([first, { cursor: 'a', force: undefined }])
    expect(lines).toEqual([
      '2 of 2 pages',
      `https://example.com/a.xml ${wordsOf('ESTATUS')}`,
      `https://example.com/a.xml ${wordsOf('EINVALXML')}`,
      `https://example.com/b.xml ${wordsOf('ESTATUS')}`
    ])
  })

  test.each(['ETIMEOUT', 'EROBOTSTIMEOUT', 'ELINKSTIMEOUT', 'ECOUNTTIMEOUT'])(
    'repeats an answer with %s and keeps the complete repeat',
    code => {
      const { lines, sent } = run([
        answer({ total: 3, errors: [failure(code)] }),
        answer({ total: 2, pages: 2 })
      ])
      expect(sent).toEqual([first, { cursor: undefined, force: 'true' }])
      expect(lines).toEqual(['2 of 2 pages'])
    }
  )

  test.each([
    [
      'under half of the highest total',
      { total: 10, cursor: 'a' },
      { total: 4 },
      3
    ],
    [
      'over half of the highest total',
      { total: 10, cursor: 'a' },
      { total: 6 },
      2
    ]
  ])('asks again for a next answer %s only', (_, one, two, requests) => {
    const { sent } = run([answer(one), answer(two), answer({ total: 10 })])
    expect(sent).toHaveLength(requests)
  })

  test('takes a repeat under half of the first total as blocked', () => {
    const { lines } = run([
      answer({ total: 10, pages: 3, errors: [failure('ETIMEOUT')] }),
      answer({ total: 1 })
    ])
    expect(lines[0]).toBe('3 of 10 pages')
  })

  test.each([
    ['the higher total', { total: 5 }, { total: 6, pages: 2 }],
    [
      'fewer errors on the same total',
      {
        total: 5,
        errors: [failure('ETIMEOUT'), failure('ESTATUS', 'https://b.com')]
      },
      { total: 5, pages: 2 }
    ]
  ])('keeps, of two partial answers, the one with %s', (_, one, two) => {
    const partial = ({ errors = [failure('ETIMEOUT')], ...rest }) =>
      answer({ ...rest, errors })
    const { lines } = run([partial(one), partial(two)])
    expect(lines[0]).toMatch(/^2 of /)
  })
})
