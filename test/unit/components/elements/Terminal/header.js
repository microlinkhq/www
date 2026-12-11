import React from 'react'
import { describe, expect, test } from 'vitest'

import Terminal from '../../../../../src/components/elements/Terminal/Terminal'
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

  test.each([
    { showHeader: false },
    { showAction: false },
    { ActionComponent: null }
  ])('shows no action with %o', props => {
    expect(actionsIn(render(props))).toBe(0)
  })
})
