import { describe, expect, test } from 'vitest'

import { colors, theme } from '../../../src/theme'
import { stylesOf } from '../../utils/styles-of'

const render = styles => stylesOf(theme(styles))

describe('theme bg auto-contrast', () => {
  test('bg injects a black/white contrast color', () => {
    expect(render({ bg: 'white' })).toEqual({
      color: '#000',
      backgroundColor: colors.white
    })
    expect(render({ bg: 'black' })).toEqual({
      color: '#FFF',
      backgroundColor: colors.black
    })
  })

  test.each([
    ['before', { color: 'secondary', bg: 'pinky' }],
    ['after', { bg: 'pinky', color: 'secondary' }]
  ])('color declared %s bg wins over the contrast color', (_, styles) => {
    expect(render(styles)).toEqual({
      color: colors.secondary,
      backgroundColor: colors.pinky
    })
  })

  test('color holds at every breakpoint of a responsive bg', () => {
    const rendered = render({ color: 'secondary', bg: ['white', 'black'] })
    const { color, backgroundColor, ...mediaQueries } = rendered

    expect({ color, backgroundColor }).toEqual({
      color: colors.secondary,
      backgroundColor: colors.white
    })
    expect(Object.values(mediaQueries)).toEqual([
      { backgroundColor: colors.black }
    ])
  })

  test('a nested block follows its own color, not the one around it', () => {
    const rendered = render({
      color: 'secondary',
      '&:hover': { color: 'link', bg: 'black05' },
      '& svg': { bg: 'white' }
    })

    expect(rendered['&:hover']).toEqual({
      color: colors.link,
      backgroundColor: colors.black05
    })
    expect(rendered['& svg']).toEqual({
      color: '#000',
      backgroundColor: colors.white
    })
  })
})
