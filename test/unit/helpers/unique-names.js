import { describe, expect, test } from 'vitest'

import { uniqueNames } from '../../../src/helpers/unique-names'

describe('uniqueNames', () => {
  test('numbers repeated names in order', () => {
    expect(uniqueNames(['a', 'b', 'a', 'a'])).toEqual(['a', 'b', 'a-2', 'a-3'])
  })

  test.each([
    [['post', 'post', 'post-2']],
    [['post-2', 'post', 'post']],
    [['post', 'post-2', 'post', 'post-2', 'post-2-2']]
  ])('never reuses a name that is already taken: %j', names => {
    const unique = uniqueNames(names)
    expect(new Set(unique).size).toBe(names.length)
    names.forEach(name => expect(unique).toContain(name))
  })

  test.each([
    [
      ['AbC', 'abc'],
      ['AbC', 'abc-2']
    ],
    [
      ['abc', 'AbC'],
      ['abc', 'AbC-2']
    ],
    [
      ['Post', 'post', 'POST-2'],
      ['Post', 'post-3', 'POST-2']
    ]
  ])('keeps names apart on systems that ignore case: %j', (names, expected) => {
    expect(uniqueNames(names)).toEqual(expected)
  })
})
