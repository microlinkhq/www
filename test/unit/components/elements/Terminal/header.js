import React from 'react'
import { ServerStyleSheet } from 'styled-components'
import { describe, expect, test } from 'vitest'

import Terminal, {
  actionPlacement
} from '../../../../../src/components/elements/Terminal/Terminal'
import { space } from '../../../../../src/theme'
import { renderMarkup } from '../../../../utils/render-markup'

const Action = ({ text }) => <button data-action={text}>copy</button>

const render = props =>
  renderMarkup(
    <Terminal ActionComponent={Action} showFade={false} {...props}>
      npm install
    </Terminal>
  )

const SPACER = '<div aria-hidden="true"'

const actionsIn = html => html.split('data-action="npm install"').length - 1

const reservedForIcon = new RegExp(`padding-right:\\s*${space[5]}`)

const compactStyles = props => {
  const sheet = new ServerStyleSheet()
  renderMarkup(
    sheet.collectStyles(
      <Terminal
        ActionComponent={Action}
        showFade={false}
        compactAction
        {...props}
      >
        npm install
      </Terminal>
    )
  )
  const css = sheet.getStyleTags()
  sheet.seal()
  return css
}

describe('Terminal header', () => {
  test('shows a title or a spacer before the action', () => {
    const titled = render({ title: 'Install' })
    expect(titled).toContain('Install</')
    expect(titled).not.toContain(SPACER)
    expect(actionsIn(titled)).toBe(1)

    const untitled = render({ title: 'Install', showTitle: false })
    expect(untitled).not.toContain('Install</')
    expect(untitled).toContain(SPACER)
    expect(actionsIn(untitled)).toBe(1)
  })

  test('draws no window buttons', () => {
    const html = render({ title: 'Install' })
    expect(html).not.toMatch(/color="(fullscreen|minimize|close)"/)
  })

  test('header content replaces the title', () => {
    const html = render({ title: 'Install', headerContent: <i>tabs</i> })
    expect(html).toContain('<i>tabs</i>')
    expect(html).not.toContain('Install</')
    expect(actionsIn(html)).toBe(1)
  })

  test('a compact action replaces the header row', () => {
    const html = render({ compactAction: true })
    expect(html).not.toContain(SPACER)
    expect(actionsIn(html)).toBe(1)
  })

  test('a centered compact action sits in the row and reserves its padding', () => {
    expect(actionPlacement(true)).toMatchObject({
      alignItems: 'center',
      top: 0,
      bottom: 0
    })
    expect(compactStyles({ centerAction: true })).toMatch(reservedForIcon)
  })

  test('a compact action stays in the corner without that padding', () => {
    expect(actionPlacement(false)).toMatchObject({ top: 2, right: 2 })
    expect(actionPlacement(false).alignItems).toBeUndefined()
    expect(compactStyles({ centerAction: false })).not.toMatch(reservedForIcon)
  })

  test.each([
    { showHeader: false },
    { showAction: false },
    { ActionComponent: null }
  ])('shows no action with %o', props => {
    expect(actionsIn(render(props))).toBe(0)
  })
})
