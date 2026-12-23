import { createElement } from 'react'

import { compileCssProp } from './compile-css-prop'
import { renderStyles } from './render-styles'

export const markSections = primitives => {
  const { default: Section } = compileCssProp({ default: primitives.Section })
  return {
    ...primitives,
    Section: props => createElement(Section, { ...props, 'data-section': '' })
  }
}

const SECTION = /<\w+[^>]*data-section[^>]*>/g

const lastValue = (rules, property) =>
  [...rules.matchAll(new RegExp(`${property}:([^;}]*)`, 'g'))].at(-1)?.[1]

const baseRulesOf = (css, classNames) =>
  classNames
    .map(name => css.match(new RegExp(`\\.${name}\\{([^}]*)\\}`))?.[1] ?? '')
    .join(';')

export const sectionPaddings = (page, options) => {
  const { html, css } = renderStyles(page, options)
  return html.match(SECTION).map(tag => {
    const [, classNames] = tag.match(/class="([^"]*)"/)
    const rules = baseRulesOf(css, classNames.split(' '))
    return ['padding-top', 'padding-bottom'].map(property =>
      lastValue(rules, property)
    )
  })
}
