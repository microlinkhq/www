import React from 'react'
import { describe, expect, test, vi } from 'vitest'

import { renderMarkup } from '../../../../../utils/render-markup'
import { ThemeField } from '../../../../../../src/components/pages/tweet-screenshot/hero/theme-field'

describe('ThemeField', () => {
  test('offers each theme the screenshot helper accepts', () => {
    const html = renderMarkup(<ThemeField value='light' onChange={() => {}} />)
    expect(html).toContain('value="light"')
    expect(html).toContain('value="dark"')
    expect(html).toContain('Light')
    expect(html).toContain('Dark')
  })
})

const radiosOf = element => {
  if (!element || typeof element !== 'object') return []
  if (Array.isArray(element)) return element.flatMap(radiosOf)
  const own = element.props?.type === 'radio' ? [element] : []
  return [...own, ...radiosOf(element.props?.children)]
}

describe('ThemeField state', () => {
  test('checks only the selected theme', () => {
    const html = renderMarkup(<ThemeField value='dark' onChange={() => {}} />)
    expect(html).toMatch(/<input[^>]*checked=""[^>]*value="dark"/)
    expect(html).not.toMatch(/<input[^>]*checked=""[^>]*value="light"/)
  })

  test('reports the theme that was picked', () => {
    const onChange = vi.fn()
    const radios = radiosOf(ThemeField({ value: 'light', onChange }))
    radios.find(radio => radio.props.value === 'dark').props.onChange()
    expect(onChange).toHaveBeenCalledWith('dark')
  })
})
