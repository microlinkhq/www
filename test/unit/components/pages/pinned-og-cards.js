import React from 'react'
import { classify } from '@microlink/og'
import { describe, expect, test, vi } from 'vitest'

import { Hero as FreeHero } from '../../../../src/components/pages/free/hero'
import HomeHero from '../../../../src/components/pages/home/hero/index'
import { renderMarkup, textOf } from '../../../utils/render-markup'

const FREE_PASS_LABEL = 'Free pass'

vi.mock('components/pages/home/overlay', () =>
  import('components/pages/home/overlay?css-prop')
)

const expectPinnedCopyIn = (hero, { variant, ...copy }) =>
  Object.values(copy).forEach(text => expect(hero).toContain(text))

describe('share cards with copy pinned in @microlink/og', () => {
  test('the /free card says what the page hero says', () => {
    const card = classify('/free')
    const hero = textOf(renderMarkup(<FreeHero />, { url: '/free' }))

    expect(card.variant).toBe('free')
    expectPinnedCopyIn(hero, card)
    expect(hero).toContain(FREE_PASS_LABEL)
  })

  test('the homepage card says what the home hero says', () => {
    const card = classify('/')
    const hero = textOf(renderMarkup(<HomeHero />))

    expect(card.variant).toBe('home')
    expectPinnedCopyIn(hero, card)
  })
})
