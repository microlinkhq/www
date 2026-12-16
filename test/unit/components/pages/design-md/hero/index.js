import React from 'react'
import { beforeEach, expect, test, vi } from 'vitest'

import { renderMarkup } from '../../../../../utils/render-markup'

const state = vi.hoisted(() => ({ current: {} }))

vi.mock('components/hook/use-forced-error', () => ({
  useForcedError: () => null
}))

vi.mock(
  '../../../../../../src/components/pages/design-md/hero/use-design-md-state',
  () => ({
    useDesignMdState: () => ({
      inputUrl: '',
      setInputUrl () {},
      inputError: '',
      setInputError () {},
      currentUrl: '',
      result: null,
      error: null,
      isLoading: false,
      skipBlurRef: { current: false },
      submit () {},
      pickExample () {},
      handleBlur () {},
      handleKeyDown () {},
      colorScheme: 'light',
      changeColorScheme () {},
      ...state.current
    })
  })
)

const { Hero } = await import(
  '../../../../../../src/components/pages/design-md/hero'
)

beforeEach(() => {
  state.current = {}
})

const switchOf = html =>
  html.slice(
    html.indexOf('aria-label="Color scheme"'),
    html.indexOf('type="submit"')
  )

test('puts the color scheme switch in the form, before Generate', () => {
  const html = renderMarkup(<Hero />)
  const form = html.slice(html.indexOf('<form'), html.indexOf('</form>'))
  expect(form).toContain('aria-label="Color scheme"')
  expect(form.indexOf('aria-label="Color scheme"')).toBeLessThan(
    form.indexOf('type="submit"')
  )
})

test('marks the chosen scheme', () => {
  state.current = { colorScheme: 'dark' }
  const html = switchOf(renderMarkup(<Hero />))
  expect(html).toMatch(/aria-checked="true"[^>]*>(<[^>]+>)*Dark/)
  expect(html).toMatch(/aria-checked="false"[^>]*>(<[^>]+>)*Light/)
})

test('the example follows the chosen scheme', () => {
  state.current = { colorScheme: 'dark' }
  expect(renderMarkup(<Hero />)).toContain('#0A0A0A')
  state.current = { colorScheme: 'light' }
  expect(renderMarkup(<Hero />)).not.toContain('#0A0A0A')
})

test('examples link to the bare domain', () => {
  const html = renderMarkup(<Hero />)
  for (const domain of ['stripe.com', 'linear.app', 'vercel.com']) {
    expect(html).toContain(`href="/tools/design-md?url=${domain}"`)
  }
  expect(html).not.toContain('?url=https')
})

test('shows the result once a site was read, instead of the example', () => {
  state.current = {
    currentUrl: 'acme.com',
    result: {
      brand: { colors: { primary: '#123456' } },
      url: 'https://acme.com'
    }
  }
  const html = renderMarkup(<Hero />)
  expect(html).toContain('acme.com')
  expect(html).not.toContain('vercel.com</span>')
})

test('hides the example while a site is shown or loading', () => {
  expect(renderMarkup(<Hero />)).toContain('vercel.com</span>')
  state.current = { currentUrl: 'acme.com' }
  expect(renderMarkup(<Hero />)).not.toContain('vercel.com</span>')
})

test('shows a request error and an input error', () => {
  state.current = {
    error: { message: 'This page has no HTML design to read.' }
  }
  expect(renderMarkup(<Hero />)).toContain(
    'This page has no HTML design to read.'
  )
  state.current = { inputError: 'Enter a domain to read.' }
  expect(renderMarkup(<Hero />)).toContain('Enter a domain to read.')
})

test('the input icon follows the typed domain', () => {
  state.current = { inputUrl: ' acme.com ' }
  expect(renderMarkup(<Hero />)).toContain('alt="Logo for https://acme.com"')
  state.current = { inputUrl: '  ' }
  expect(renderMarkup(<Hero />)).not.toContain('alt="Logo for')
})
