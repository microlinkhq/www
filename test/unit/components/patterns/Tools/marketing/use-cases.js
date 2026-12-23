import React from 'react'
import { describe, expect, test } from 'vitest'

import { UseCases } from '../../../../../../src/components/patterns/Tools/marketing/use-cases'
import { renderMarkup } from '../../../../../utils/render-markup'

const LINK = { href: '/screenshot', alt: 'Screenshot API', text: 'Read more' }

const render = ({ link = LINK, ...props } = {}) =>
  renderMarkup(
    <UseCases
      title='Use cases'
      caption='For every team'
      useCases={[{ title: 'For developers', items: ['Automate'], link }]}
      {...props}
    />
  )

describe('UseCases', () => {
  test('puts the link after the list by default', () => {
    const markup = render()

    expect(markup.indexOf('Read more')).toBeGreaterThan(markup.indexOf('</ul>'))
    expect(markup).toContain('aria-label="Screenshot API"')
  })

  test('puts the link inside the list when asked', () => {
    const markup = render({ linkPlacement: 'in-list' })

    expect(markup).toContain('Read more')
    expect(markup.indexOf('Read more')).toBeLessThan(markup.indexOf('</ul>'))
  })

  test('renders a use case that has no link', () => {
    const markup = render({ link: null })

    expect(markup).toContain('Automate')
    expect(markup).not.toContain('<a ')
  })

  test('writes a use case given as text in a paragraph', () => {
    const markup = renderMarkup(
      <UseCases
        title='Use cases'
        caption='For every team'
        useCases={[{ title: 'QA', content: 'Catch regressions' }]}
      />
    )

    expect(markup).toContain('Catch regressions')
    expect(markup).not.toContain('<ul')
  })
})
