import React from 'react'
import { expect, test } from 'vitest'

import CodeEditor from '../../../../src/components/elements/CodeEditor/CodeEditor'
import Terminal from '../../../../src/components/elements/Terminal/Terminal'
import { ancestorsOf, styledTree } from '../../../utils/styled-tree'

const CODE = 'a-very-long-option-name'

test.each([
  [
    'CodeEditor',
    <CodeEditor language='bash' key='editor'>
      {CODE}
    </CodeEditor>
  ],
  ['Terminal', <Terminal key='terminal'>{CODE}</Terminal>]
])('%s never adds a hyphen to the code it wraps', (_, element) => {
  const block = styledTree(element)
  const text = block.find(
    node => node.childNodes.length === 0 && node.textContent.includes('very')
  )
  const hyphens = ancestorsOf(text)
    .map(node => [...block.styleOf(node).matchAll(/(?:^|;)hyphens:(\w+)/g)])
    .find(declared => declared.length > 0)
  expect(hyphens.at(-1)[1]).toBe('none')
})
