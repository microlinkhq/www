import { describe, expect, test } from 'vitest'

import { colors, sizes, theme } from '../../../src/theme'
import { withoutContrastOverColor } from '../../../src/theme/css'
import { stylesOf } from '../../utils/styles-of'

const render = styles => stylesOf(theme(styles))

const withoutColors = rendered =>
  JSON.parse(
    JSON.stringify(rendered, (key, value) =>
      key === 'color' ? undefined : value
    )
  )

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
      const colored = render({ color: 'link', ...styles })

      expect(colored.color).toBe(colors.link)
      expect(withoutColors(colored)).toEqual(withoutColors(render(styles)))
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

test.each([
  ['minWidth', 'minWidth'],
  ['minHeight', 'minHeight'],
  ['minW', 'minWidth'],
  ['minH', 'minHeight']
])('%s: 0 lets the element shrink', (name, property) => {
  expect(render({ [name]: 0 })).toEqual({ [property]: '0px' })
  expect(render({ [name]: '0' })).toEqual({ [property]: '0px' })
})

test('a zero minimum holds inside a breakpoint and a nested block', () => {
  const {
    minHeight,
    '& > *': child,
    ...mediaQueries
  } = render({
    minHeight: ['320px', 0],
    '& > *': { minWidth: 0 }
  })

  expect(minHeight).toBe('320px')
  expect(Object.values(mediaQueries)).toEqual([{ minHeight: '0px' }])
  expect(child).toEqual({ minWidth: '0px' })
})

test('the other minimums still read the scale', () => {
  expect(render({ minWidth: 3, minHeight: '44px' })).toEqual({
    minWidth: sizes[3],
    minHeight: '44px'
  })
})

test.each([
  ['width', ['width']],
  ['height', ['height']],
  ['maxWidth', ['maxWidth']],
  ['maxHeight', ['maxHeight']],
  ['w', ['width']],
  ['h', ['height']],
  ['maxW', ['maxWidth']],
  ['maxH', ['maxHeight']],
  ['size', ['width', 'height']]
])('%s: 0 still reads the scale', (name, properties) => {
  expect(render({ [name]: 0 })).toEqual(
    Object.fromEntries(properties.map(property => [property, sizes[0]]))
  )
})
