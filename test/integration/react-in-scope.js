import fs from 'node:fs'
import { parseSync } from 'vite'
import { describe, expect, test } from 'vitest'
import { SRC, relative, walk } from '../utils/jsx-source'

const childNodes = node =>
  Object.values(node)
    .flat()
    .filter(value => value && typeof value.type === 'string')

const someNode = (root, matches) => {
  const pending = [root]
  while (pending.length > 0) {
    const node = pending.pop()
    if (matches(node)) return true
    pending.push(...childNodes(node))
  }
  return false
}

const isJsx = ({ type }) => type === 'JSXElement' || type === 'JSXFragment'

const importsReact = ({ type, specifiers }) =>
  type === 'ImportDeclaration' &&
  specifiers.some(({ local }) => local.name === 'React')

const lacksReact = code => {
  const { program, errors } = parseSync('file.jsx', code)
  if (errors.length > 0) throw new Error(errors[0].message)
  return someNode(program, isJsx) && !program.body.some(importsReact)
}

describe('React in scope', () => {
  test('spots JSX in a file that does not import React', () => {
    expect(lacksReact("import a from 'a'\nexport const b = <a />")).toBe(true)
    expect(lacksReact('export const b = () => <>text</>')).toBe(true)
    expect(
      lacksReact("import React from 'react'\nexport const b = <a />")
    ).toBe(false)
    expect(lacksReact('export const b = "<a />"')).toBe(false)
  })

  test('every file with JSX imports React, which the site build needs', () => {
    const offenders = walk(SRC)
      .filter(file => lacksReact(fs.readFileSync(file, 'utf8')))
      .map(relative)

    expect(offenders).toEqual([])
  })
})
