import React from 'react'
import { describe, expect, test } from 'vitest'

import {
  OneLineCard,
  TweetCard,
  TwitterCard
} from '../../../../../src/components/pages/embed/PreviewCards'
import { renderMarkup, textOf } from '../../../../utils/render-markup'

describe.each([
  ['OneLineCard', OneLineCard],
  ['TwitterCard', TwitterCard],
  ['TweetCard', TweetCard]
])('%s host label', (_, Card) => {
  const textFor = url => textOf(renderMarkup(<Card data={{ url }} />))

  test('is the host of the url', () => {
    expect(textFor('https://www.vercel.com/blog')).toContain('vercel.com')
  })

  test('falls back to the demo host for a url it cannot read', () => {
    expect(textFor('not a url')).toContain('stripe.com')
    expect(textFor('not a url')).not.toContain('not a url')
  })
})
