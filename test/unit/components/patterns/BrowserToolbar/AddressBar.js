import React, { createRef } from 'react'
import { describe, expect, test } from 'vitest'

import { AddressBar } from '../../../../../src/components/patterns/BrowserToolbar/AddressBar'
import { renderMarkup } from '../../../../utils/render-markup'

const render = props =>
  renderMarkup(
    <AddressBar
      ui={{ isFocused: true }}
      inputRef={createRef()}
      displayValue='example.com'
      handleChange={() => {}}
      history={['https://first.com/path', 'http://second.com']}
      {...props}
    />
  )

describe('AddressBar', () => {
  test('lists recent urls without https, http stays visible', () => {
    const html = render()
    expect(html).toContain('<span>first.com/path</span>')
    expect(html).toContain('<span>http://second.com</span>')
  })

  test('is a plain input when the history has no active option', () => {
    const html = render()
    expect(html).not.toContain('combobox')
    expect(html).not.toContain('aria-selected')
    expect(html).not.toContain('id="recent-url')
  })

  test('points the combobox at its active option', () => {
    const html = render({ activeIndex: 1 })
    expect(html).toContain('role="combobox"')
    expect(html).toContain('aria-expanded="true"')
    expect(html).toContain('aria-controls="recent-urls-listbox"')
    expect(html).toContain('id="recent-urls-listbox"')
    expect(html).toContain('aria-activedescendant="recent-url-1"')
    expect(html).toMatch(
      /id="recent-url-0"[^>]*aria-selected="false"[\s\S]*id="recent-url-1"[^>]*aria-selected="true"/
    )
  })

  test('keeps the combobox before any option is active', () => {
    const html = render({ activeIndex: -1 })
    expect(html).toContain('role="combobox"')
    expect(html).not.toContain('aria-activedescendant')
    expect(html).not.toContain('aria-selected="true"')
  })

  test.each([{ ui: {} }, { history: [] }])(
    'hides the history with %o',
    props => {
      expect(render(props)).not.toContain('role="listbox"')
    }
  )
})
