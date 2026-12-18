import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { ThemeProvider } from 'styled-components'
import { describe, expect, test, vi } from 'vitest'

import theme from '../../../../../../src/theme'

vi.mock('components/pages/design-md/brand-sections', () => ({
  BrandSections: ({ groups, name }) => `sections:${name}:${groups.join(',')}`
}))
vi.mock('components/pages/design-md/copy', () => ({
  copiedToast: () => () => {}
}))
vi.mock('components/patterns/ApiError/ErrorModal', () => ({
  ErrorModal: ({ error }) => `modal:${error.message}`
}))
vi.mock('components/patterns/BrowserToolbar/BrowserDetails', () => ({
  BrowserDetails: () => null
}))
vi.mock('components/hook/use-error-modal-focus', () => ({
  useErrorModalFocus: () => {}
}))
vi.mock('components/hook/use-clipboard', () => ({
  useClipboard: () => [() => null, () => {}]
}))

const { Viewport } = await import(
  '../../../../../../src/components/pages/brand/hero/viewport'
)

const render = props =>
  renderToStaticMarkup(
    createElement(
      ThemeProvider,
      { theme },
      createElement(Viewport, {
        result: { url: 'https://stripe.com', brand: {}, groups: ['colors'] },
        groups: ['colors'],
        details: {},
        ...props
      })
    )
  )

describe('brand viewport', () => {
  test('renders only the selected groups the result was asked for', () => {
    expect(render({ groups: ['logo', 'colors'] })).toContain(
      'sections:Stripe:colors<'
    )
  })

  test('asks for a group when none is selected', () => {
    const html = render({ groups: [] })
    expect(html).toContain('Turn on at least one group')
    expect(html).not.toContain('sections:')
  })

  test('offers a reload when no selected group was read', () => {
    const html = render({ groups: ['logo'] })
    expect(html).toContain('Reload to read the selected groups.')
    expect(html).not.toContain('sections:')
    expect(render({ groups: ['logo'], isLoading: true })).toContain(
      'sections:Stripe:<'
    )
  })

  test('keeps the read sections and offers a reload for the unread ones', () => {
    const html = render({ groups: ['logo', 'colors'] })
    expect(html).toContain('Reload to read the selected groups.')
    expect(html).toContain('sections:Stripe:colors<')

    expect(render({ groups: ['colors'] })).not.toContain('Reload to read')
    expect(
      render({ groups: ['logo', 'colors'], isLoading: true })
    ).not.toContain('Reload to read')
  })

  test('shows the error modal only with an error', () => {
    expect(render()).not.toContain('modal:')
    expect(render({ error: { message: 'boom' } })).toContain('modal:boom')
  })
})
