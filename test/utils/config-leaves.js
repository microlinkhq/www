import { isValidElement } from 'react'

import toPlainText from '../../src/components/patterns/Faq/to-plain-text'

export const configLeaves = (node, path = '') =>
  isValidElement(node) || node === null || typeof node !== 'object'
    ? [[path, toPlainText(node)]]
    : Object.entries(node).flatMap(([key, value]) =>
      configLeaves(value, `${path}.${key}`)
    )
