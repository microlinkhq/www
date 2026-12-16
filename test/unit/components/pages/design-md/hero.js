import React from 'react'
import { expect, test, vi } from 'vitest'

import { renderMarkup } from '../../../../utils/render-markup'

const state = vi.hoisted(() => ({ colorScheme: 'light' }))

vi.mock('components/hook/use-forced-error', () => ({
  useForcedError: () => null
}))

vi.mock(
  '../../../../../src/components/pages/design-md/hero/use-design-md-state',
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
      fetchSite () {},
      submit () {},
      handleBlur () {},
      handleKeyDown () {},
      colorScheme: state.colorScheme,
      changeColorScheme () {}
    })
  })
)

const { Hero } = await import(
  '../../../../../src/components/pages/design-md/hero'
)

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
  state.colorScheme = 'dark'
  const html = switchOf(renderMarkup(<Hero />))
  expect(html).toMatch(/aria-checked="true"[^>]*>(<[^>]+>)*Dark/)
  expect(html).toMatch(/aria-checked="false"[^>]*>(<[^>]+>)*Light/)
})

test('the example follows the chosen scheme', () => {
  state.colorScheme = 'dark'
  expect(renderMarkup(<Hero />)).toContain('#0A0A0A')
  state.colorScheme = 'light'
  expect(renderMarkup(<Hero />)).not.toContain('#0A0A0A')
})

test('examples link to the bare domain', () => {
  const html = renderMarkup(<Hero />)
  for (const domain of ['stripe.com', 'linear.app', 'vercel.com']) {
    expect(html).toContain(`href="/tools/design-md?url=${domain}"`)
  }
  expect(html).not.toContain('?url=https')
})
