import fs from 'node:fs'
import { parseSync } from 'vite'
import { describe, expect, test } from 'vitest'
import { SRC, relative, walk } from '../utils/jsx-source'

const SOURCE_FILE = /\.[jt]sx?$/
const TYPESCRIPT_FILE = /\.tsx?$/

const siteFiles = () => [
  ...walk(SRC),
  ...fs.readdirSync(process.cwd()).filter(file => SOURCE_FILE.test(file))
]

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

const isReactSpecifier = ({ type, importKind, imported, local }) =>
  importKind !== 'type' &&
  local.name === 'React' &&
  (type !== 'ImportSpecifier' || imported.name === 'default')

const importsReact = ({ type, importKind, source, specifiers }) =>
  type === 'ImportDeclaration' &&
  importKind !== 'type' &&
  source.value === 'react' &&
  specifiers.some(isReactSpecifier)

const isReactRequire = ({ id, init }) =>
  id.name === 'React' &&
  init?.callee?.name === 'require' &&
  init.arguments[0]?.value === 'react'

const requiresReact = ({ type, declarations }) =>
  type === 'VariableDeclaration' && declarations.some(isReactRequire)

const bringsReact = node => importsReact(node) || requiresReact(node)

const lacksReact = (code, file = 'file.js') => {
  const parsedAs = TYPESCRIPT_FILE.test(file) ? file : 'file.jsx'
  const { program, errors } = parseSync(parsedAs, code)
  if (errors.length > 0) throw new Error(`${file}: ${errors[0].message}`)
  return someNode(program, isJsx) && !program.body.some(bringsReact)
}

describe('React in scope', () => {
  test.each([
    'export const a = <b />',
    'export const a = () => <>text</>',
    "import a from 'a'\nexport const b = <a />",
    "import React from './react'\nexport const a = <b />",
    "import { React } from 'react'\nexport const a = <b />",
    "const { React } = require('react')\nexport const a = <b />",
    "const React = require('./react')\nexport const a = <b />",
    "const React = load('react')\nexport const a = <b />",
    "import R from 'react'\nexport const a = <b />",
    'const React = require()\nexport const a = <b />',
    'const React = preact\nexport const a = <b />',
    'let React\nexport const a = <b />'
  ])('rejects JSX without React: %j', code => {
    expect(lacksReact(code)).toBe(true)
  })

  test.each([
    "import React from 'react'\nexport const a = <b />",
    "import * as React from 'react'\nexport const a = <b />",
    "import { default as React } from 'react'\nexport const a = <b />",
    "const React = require('react')\nexports.a = <b />",
    'export const a = "<b />"'
  ])('accepts: %j', code => {
    expect(lacksReact(code)).toBe(false)
  })

  test('reads TypeScript files as TypeScript', () => {
    expect(lacksReact('export const a = <number>1', 'a.ts')).toBe(false)
    expect(
      lacksReact(
        "import type React from 'react'\nexport const a = <b />",
        'a.tsx'
      )
    ).toBe(true)
  })

  test('does not count a React specifier marked as a type', () => {
    expect(
      lacksReact(
        "import { type default as React } from 'react'\nexport const a = <b />",
        'a.tsx'
      )
    ).toBe(true)
  })

  test('fails loudly on a file it cannot parse', () => {
    expect(() => lacksReact('export const a = <b', 'a.js')).toThrow('a.js: ')
  })

  test('looks at src and the root Gatsby files', () => {
    expect(siteFiles().map(relative)).toEqual(
      expect.arrayContaining([
        'gatsby-ssr.js',
        'gatsby-browser.js',
        'src/components/pages/embed-url/tool/highlighted-html.js'
      ])
    )
  })

  test('every file with JSX imports React, which the site build needs', () => {
    const offenders = siteFiles()
      .filter(file => lacksReact(fs.readFileSync(file, 'utf8'), file))
      .map(relative)

    expect(offenders).toEqual([])
  })
})
