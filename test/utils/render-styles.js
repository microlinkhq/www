import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { ServerLocation } from '@gatsbyjs/reach-router'
import { ServerStyleSheet, ThemeProvider } from 'styled-components'
import themeSpec from '../../src/theme'

export const renderStyles = (element, { url = '/' } = {}) => {
  const sheet = new ServerStyleSheet()
  try {
    const html = renderToStaticMarkup(
      sheet.collectStyles(
        <ServerLocation url={url}>
          <ThemeProvider theme={themeSpec}>{element}</ThemeProvider>
        </ServerLocation>
      )
    )
    return { html, css: sheet.getStyleTags() }
  } finally {
    sheet.seal()
  }
}

export const rulesOf = ({ html, css }, attribute) => {
  const [element] = html.match(new RegExp(`<\\w+[^>]*${attribute}[^>]*>`))
  const [, classNames] = element.match(/class="([^"]*)"/)
  return classNames
    .split(' ')
    .map(name => css.match(new RegExp(`\\.${name}\\{[^}]*\\}`))?.[0])
    .join('')
}
