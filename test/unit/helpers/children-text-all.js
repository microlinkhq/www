import React from 'react'
import { describe, it, expect } from 'vitest'

import { childrenTextAll } from '../../../src/helpers/children-text-all.js'

const values = [
  ['a string', 'a b', 'a b'],
  ['a list of strings', ['a ', 'b'], 'a b'],
  ['a single element', <b key='b'>c</b>, 'c'],
  ['text before an element', ['a ', <b key='b'>c</b>], 'a c'],
  ['text around an element', ['a ', <b key='b'>c</b>, ' d'], 'a c d'],
  ['sibling elements', [<b key='a'>a</b>, <b key='b'>b</b>], 'ab'],
  [
    'nested mixed children',
    <p key='p'>
      a <b>b</b> c
    </p>,
    'a b c'
  ],
  ['an element without children', ['a', <br key='br' />, 'b'], 'ab'],
  ['a zero inside an element', ['a ', <b key='b'>{0}</b>], 'a 0'],
  ['a bare zero', 0, '0'],
  ['no children', undefined, '']
]

describe('childrenTextAll', () => {
  values.forEach(([name, children, result]) => {
    it(`${name} → '${result}'`, () => {
      expect(childrenTextAll(children)).toBe(result)
    })
  })
})
