import React from 'react'
import { ServerStyleSheet } from 'styled-components'
import { describe, expect, test } from 'vitest'

import Heading from '../../../../src/components/elements/Heading'
import Subhead from '../../../../src/components/elements/Subhead'
import { renderMarkup } from '../../../utils/render-markup'

const TITLES = {
  Heading,
  Subhead
}

const stylesOf = element => {
  const sheet = new ServerStyleSheet()
  renderMarkup(sheet.collectStyles(element))
  const css = sheet.getStyleTags()
  sheet.seal()
  return css
}

describe('titles', () => {
  test('covers Heading and Subhead', () => {
    expect(Object.keys(TITLES)).toEqual(['Heading', 'Subhead'])
  })

  test.each(Object.entries(TITLES))(
    '%s splits into lines of similar length',
    (_, Title) => {
      expect(stylesOf(<Title>Connect your agent to the web</Title>)).toMatch(
        /text-wrap:\s*balance/
      )
    }
  )
})
