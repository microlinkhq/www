import { createElement } from 'react'

import { compileCssProp } from './compile-css-prop'
import { renderStyles, styleOf } from './render-styles'

export const markSections = primitives => {
  const { default: Section } = compileCssProp({ default: primitives.Section })
  return {
    ...primitives,
    Section: props => createElement(Section, { ...props, 'data-section': '' })
  }
}

const SECTION = /<\w+[^>]*data-section[^>]*>/g

export const sectionPaddings = (page, options) => {
  const { html, css } = renderStyles(page, options)
  return html
    .match(SECTION)
    .map(tag =>
      ['padding-top', 'padding-bottom'].map(property =>
        styleOf(tag, css, property)
      )
    )
}
