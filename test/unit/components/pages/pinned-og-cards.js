import React from 'react'
import { classify } from '@microlink/og'
import { describe, expect, test, vi } from 'vitest'

import { Hero as FreeHero } from '../../../../src/components/pages/free/hero'
import HomeHero from '../../../../src/components/pages/home/hero/index'
import { FREE_PLAN_REQUESTS_PER_DAY } from '../../../../src/helpers/free-tier'
import { renderMarkup, textOf } from '../../../utils/render-markup'

vi.mock('components/pages/home/overlay', () =>
  import('components/pages/home/overlay?css-prop')
)

describe('share cards with copy pinned in @microlink/og', () => {
  test('the /free card says what the page hero says', () => {
    const card = classify('/free')
    const hero = textOf(renderMarkup(<FreeHero />, { url: '/free' }))

    expect(card.variant).toBe('free')
    expect(hero).toContain(card.title)
    expect(hero).toContain(card.description)
    expect(card.quota).toBe(`${FREE_PLAN_REQUESTS_PER_DAY} requests / day`)
  })

  test('the homepage card says what the home hero says', () => {
    const card = classify('/')
    const hero = textOf(renderMarkup(<HomeHero />))

    expect(card.variant).toBe('home')
    expect(hero).toContain(`${card.title} ${card.highlight}`)
    expect(hero).toContain(card.description)
  })
})
