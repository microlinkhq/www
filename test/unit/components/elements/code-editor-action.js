import React from 'react'
import { ServerStyleSheet } from 'styled-components'
import { describe, expect, test } from 'vitest'

import CodeEditor from '../../../../src/components/elements/CodeEditor/CodeEditor'
import { space } from '../../../../src/theme'
import { renderMarkup } from '../../../utils/render-markup'

const stylesOf = element => {
  const sheet = new ServerStyleSheet()
  renderMarkup(sheet.collectStyles(element))
  const styles = sheet.getStyleTags()
  sheet.seal()
  return styles
}

const RESERVED_FOR_ICON = new RegExp(`padding-right:\\s*${space[5]}`)

const FIRST_LINE_RESERVED_FOR_ICON = new RegExp(
  `\\.code-line:first-child\\s*{[^}]*padding-right:\\s*${space[4]}`
)

const HEADER_SPACER = '<div aria-hidden="true"'

const editor = source => (
  <CodeEditor language='shell' autoHeight showTitle={false}>
    {source}
  </CodeEditor>
)

describe('code editor copy action', () => {
  test('one command keeps room for the icon on its own row', () => {
    expect(stylesOf(editor('npm install microlink.io'))).toMatch(
      RESERVED_FOR_ICON
    )
    expect(stylesOf(editor('npm install microlink.io'))).not.toMatch(
      FIRST_LINE_RESERVED_FOR_ICON
    )
  })

  test('several commands share the first row with the icon', () => {
    const block = editor('npm install a\nnpm install b')
    expect(renderMarkup(block)).not.toContain(HEADER_SPACER)
    expect(stylesOf(block)).toMatch(FIRST_LINE_RESERVED_FOR_ICON)
    expect(stylesOf(block)).not.toMatch(RESERVED_FOR_ICON)
  })

  test('a titled block keeps the icon in its header', () => {
    const block = (
      <CodeEditor language='json' autoHeight title='response.json'>
        {'{ "a": 1 }'}
      </CodeEditor>
    )
    expect(renderMarkup(block)).toContain('response.json</')
    expect(stylesOf(block)).not.toMatch(FIRST_LINE_RESERVED_FOR_ICON)
  })

  test('a block with custom actions keeps them in the header', () => {
    const ActionComponent = () => <nav>language tabs</nav>
    const block = (
      <CodeEditor language='js' autoHeight ActionComponent={ActionComponent}>
        {'const a = 1\nconst b = 2'}
      </CodeEditor>
    )
    expect(renderMarkup(block)).toContain(HEADER_SPACER)
    expect(stylesOf(block)).not.toMatch(FIRST_LINE_RESERVED_FOR_ICON)
  })

  test('a block with a fixed height keeps the icon above the scrolling code', () => {
    const block = <CodeEditor language='json'>{'{ "a": 1 }'}</CodeEditor>
    expect(renderMarkup(block)).toContain(HEADER_SPACER)
  })
})
