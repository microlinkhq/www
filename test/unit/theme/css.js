import { describe, expect, test } from 'vitest'

import { colors, theme } from '../../../src/theme'
import { withoutContrastOverColor } from '../../../src/theme/css'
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

  test.each([undefined, null])('a color of %s asks for no color', color => {
    expect(render({ color, bg: 'black' })).toMatchObject({
      color: '#FFF',
      backgroundColor: colors.black
    })
  })

  test('a null bg next to a color sets no background', () => {
    expect(render({ color: 'link', bg: null })).toEqual({ color: colors.link })
  })

  test.each([{ color: 'link' }, { bg: 'white' }, {}])(
    'styles without both a color and a bg are left as they are: %o',
    styles => {
      expect(withoutContrastOverColor(styles)).toBe(styles)
    }
  )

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

  test.each(['backgroundColor', 'bgColor'])(
    'a responsive %s next to bg paints what it paints without a color',
    name => {
      const styles = { bg: ['white', 'black'], [name]: ['pinky', null] }
      const { color, ...rendered } = render({ color: 'link', ...styles })
      const { color: contrast, ...uncolored } = render(styles)

      expect(color).toBe(colors.link)
      expect(JSON.parse(JSON.stringify(rendered))).toEqual(
        JSON.parse(
          JSON.stringify(uncolored, (key, value) =>
            key === 'color' ? undefined : value
          )
        )
      )
    }
  )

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
