import { describe, expect, test } from 'vitest'

import { read, SOURCES } from '../../utils/mql-examples.js'

const namesOf = (text, pattern) =>
  [...text.matchAll(pattern)].map(([, name]) => name)

const lineOf = (path, start) =>
  read(path)
    .split('\n')
    .find(line => line.startsWith(start))

const documentedTypes = namesOf(
  lineOf('src/content/docs/sdk/methods/extract/type.md', 'Values:'),
  /<Type children="'([^']+)'"\/>/g
)

const typesInUnknownTypeAnswer = namesOf(
  read('src/content/fragments/unknown-type.md').split('Use one of ')[1],
  /`(\w+)`/g
)

const RULE_TYPE =
  /\b(?:selector|selectorAll|attr):[^{}]*?\btype:\s*\[?\s*'([^']+)'/g

const ruleTypes = SOURCES.flatMap(path =>
  namesOf(read(path), RULE_TYPE).map(type => ({ path, type }))
)

describe('data rule types', () => {
  test('the type reference lists the types the unknown type answer names', () => {
    expect(documentedTypes).not.toHaveLength(0)
    expect(documentedTypes).toEqual(typesInUnknownTypeAnswer)
  })

  test('every example uses a documented type', () => {
    expect(ruleTypes).not.toHaveLength(0)
    expect(
      ruleTypes.filter(({ type }) => !documentedTypes.includes(type))
    ).toEqual([])
  })
})
