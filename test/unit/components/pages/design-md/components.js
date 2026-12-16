import React from 'react'
import { expect, test } from 'vitest'

import { renderMarkup } from '../../../../utils/render-markup'
import { Components } from '../../../../../src/components/pages/design-md/components'
import stripe from '../../../../utils/fixtures/brand/stripe.com.json'

const textOf = html => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ')

test('names the components the page did not have', () => {
  const brand = { ...stripe, components: { ...stripe.components, input: null } }
  expect(textOf(renderMarkup(<Components brand={brand} />))).toContain(
    'Not read: input.'
  )
})

test('names nothing when every component was read', () => {
  const brand = {
    ...stripe,
    components: { ...stripe.components, input: { background: '#FFFFFF' } }
  }
  expect(textOf(renderMarkup(<Components brand={brand} />))).not.toContain(
    'Not read'
  )
})
