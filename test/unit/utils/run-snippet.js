import { describe, expect, test } from 'vitest'

import { printedBy, printsMore, runSnippet } from '../../utils/run-snippet'

describe('printedBy', () => {
  test('reads the output comments and skips the code around them', () => {
    expect(printedBy("console.log('a')\n// a\n\nlog(b) // b\n// c d")).toEqual([
      'a',
      'c d'
    ])
  })

  test('reads an indented output comment', () => {
    expect(printedBy('if (a) {\n  // a\n}')).toEqual(['a'])
  })

  test('skips the mark that stands for more output', () => {
    expect(printedBy('// a\n// …')).toEqual(['a'])
  })

  test('finds nothing in a snippet that shows no output', () => {
    expect(printedBy('const a = 1')).toEqual([])
  })
})

describe('printsMore', () => {
  test.each([
    ['// a\n// …', true],
    ['// a', false],
    ["console.log('…')", false]
  ])('%j → %s', (snippet, expected) => {
    expect(printsMore(snippet)).toBe(expected)
  })
})

describe('runSnippet', () => {
  test('returns each printed line, with its values joined by a space', async () => {
    expect(await runSnippet("console.log(200, 'a')\nconsole.log('b')")).toEqual(
      ['200 a', 'b']
    )
  })

  test('waits for the calls the snippet makes to the client', async () => {
    const microlink = { network: async url => [`${url}/api`] }
    const snippet =
      "const [found] = await microlink.network('https://a.com')\nconsole.log(found)"
    expect(await runSnippet(snippet, microlink)).toEqual(['https://a.com/api'])
  })

  test('fails when the snippet fails', async () => {
    await expect(runSnippet("throw new Error('refused')")).rejects.toThrow(
      'refused'
    )
  })
})
