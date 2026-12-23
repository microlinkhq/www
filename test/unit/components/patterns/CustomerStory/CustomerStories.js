import React from 'react'
import { describe, expect, test } from 'vitest'

import { CustomerStories } from '../../../../../src/components/patterns/CustomerStory/CustomerStories'
import { renderStyles } from '../../../../utils/render-styles'

const render = slugs =>
  renderStyles(
    <CustomerStories slugs={slugs} accent='red' eventLocation='Embed'>
      Two short reads.
    </CustomerStories>
  )

describe('CustomerStories', () => {
  test('links every story in order and reports where it was clicked', () => {
    const { html } = render(['luckynote', 'mymahi'])
    const links = Array.from(html.matchAll(/<a [^>]*>/g), ([tag]) => [
      tag.match(/href="([^"]*)"/)[1],
      tag.match(/data-event-location="([^"]*)"/)[1],
      tag.match(/data-event-name="([^"]*)"/)[1]
    ])

    expect(links).toEqual([
      ['/use-cases/customers/luckynote', 'Embed', 'Customer Story Luckynote'],
      ['/use-cases/customers/mymahi', 'Embed', 'Customer Story MyMahi']
    ])
    expect(html).toContain('Two short reads.')
  })

  test.each([
    [2, ['mymahi', 'luckynote']],
    [3, ['mymahi', 'luckynote', 'techtailors']]
  ])('gives %i stories one column each on a wide screen', (columns, slugs) => {
    expect(render(slugs).css).toContain(`repeat(${columns}, 1fr)`)
  })

  test('fails the build on an unknown customer', () => {
    expect(() => render(['mymahi', 'nobody'])).toThrow()
  })
})
