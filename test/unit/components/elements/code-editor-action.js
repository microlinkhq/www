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
  })

  test('several commands keep the icon in the header above them', () => {
    expect(stylesOf(editor('npm install a\nnpm install b'))).not.toMatch(
      RESERVED_FOR_ICON
    )
  })
})
