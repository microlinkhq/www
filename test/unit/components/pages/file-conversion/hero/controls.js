import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { ThemeProvider } from 'styled-components'
import { expect, test, vi } from 'vitest'

import theme from '../../../../../../src/theme'

const mocks = vi.hoisted(() => ({ segmented: null, toggles: null }))

vi.mock('components/elements/SegmentedControl/SegmentedControl', () => ({
  SegmentedControl: props => {
    mocks.segmented = props
    return null
  }
}))
vi.mock('components/patterns/OptionToggles/OptionToggles', () => ({
  OptionToggles: props => {
    mocks.toggles = props
    return null
  }
}))

const { ConversionControls } = await import(
  '../../../../../../src/components/pages/file-conversion/hero/controls'
)

test('the toggles know the format that disables them', () => {
  renderToStaticMarkup(
    createElement(
      ThemeProvider,
      { theme },
      createElement(ConversionControls, {
        format: 'pdf',
        options: { landscape: true }
      })
    )
  )
  expect(mocks.segmented.value).toBe('pdf')
  expect(mocks.toggles.values).toEqual({ landscape: true, format: 'pdf' })
})
