import React from 'react'
import { describe, expect, test } from 'vitest'

import HomeOpenSource from '../../../../../src/components/pages/home/open-source'
import OpenSource, {
  getRepoStars
} from '../../../../../src/components/patterns/OpenSource'
import { renderMarkup, textOf } from '../../../../utils/render-markup'

const cardsOf = html =>
  [
    ...html.matchAll(
      /<a[^>]*href="(https:\/\/github\.com\/microlinkhq\/[^"]+)"[^>]*>([\s\S]*?)<\/a>/g
    )
  ].map(([, href, body]) => ({ href, text: textOf(body) }))

describe('the open source section', () => {
  test('shows each repo it was given with its link, text and stars', () => {
    const html = renderMarkup(
      <OpenSource repos={['browserless', 'metascraper']} caption='Why' />
    )
    const cards = cardsOf(html)
    expect(cards.map(({ href }) => href)).toEqual([
      'https://github.com/microlinkhq/browserless',
      'https://github.com/microlinkhq/metascraper'
    ])
    expect(cards[0].text).toContain('What browserless does')
    expect(cards[0].text).toContain('1.8k')
    expect(cards[1].text).toContain('2.8k')
    expect(textOf(html)).toContain('Why')
    expect(html).toMatch(/<h2/)
  })

  test('leaves out a repo that no longer exists', () => {
    const html = renderMarkup(<OpenSource repos={['browserless', 'gone']} />)
    expect(cardsOf(html)).toHaveLength(1)
  })

  test('gives pages the star count of a repo', () => {
    expect(getRepoStars('metascraper')).toBe(2761)
    expect(getRepoStars('gone')).toBeUndefined()
  })
})

test('the home page shows three repos and rounds the project count down', () => {
  const html = renderMarkup(<HomeOpenSource />)
  expect(cardsOf(html).map(({ href }) => href.split('/').at(-1))).toEqual([
    'metascraper',
    'browserless',
    'unavatar'
  ])
  expect(html).toMatch(/<a[^>]*href="\/open-source"/)
  expect(textOf(html)).toContain('50+ projects')
})
