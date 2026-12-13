import { describe, expect, test } from 'vitest'

import { nextMenuItem } from '../../../../../../src/components/pages/home/hero/menu-navigation'

const cell = (name, x, y) => ({
  name,
  getBoundingClientRect: () => ({ left: x, top: y, width: 100, height: 32 })
})

const providers = [
  cell('amazon', 0, 0),
  cell('facebook', 120, 0),
  cell('maps', 240, 0),
  cell('tiktok', 0, 44)
]
const products = [
  cell('screenshot', 0, 120),
  cell('pdf', 120, 120),
  cell('markdown', 240, 120)
]
const items = [...providers, ...products]
const move = (from, key) =>
  nextMenuItem(
    items,
    items.find(i => i.name === from),
    key
  )?.name

describe('menu arrow keys', () => {
  test('left and right walk the reading order and stop at the ends', () => {
    expect(move('amazon', 'ArrowRight')).toBe('facebook')
    expect(move('tiktok', 'ArrowRight')).toBe('screenshot')
    expect(move('amazon', 'ArrowLeft')).toBe('amazon')
    expect(move('markdown', 'ArrowRight')).toBe('markdown')
  })

  test('down lands on the nearest item in the next visual row', () => {
    expect(move('amazon', 'ArrowDown')).toBe('tiktok')
    expect(move('maps', 'ArrowDown')).toBe('tiktok')
    expect(move('tiktok', 'ArrowDown')).toBe('screenshot')
  })

  test('a few pixels of wrap stays one row, and a step past that opens the next', () => {
    const a = cell('a', 0, 0)
    const next = cell('next', 0, 44)
    const wrapped = cell('wrapped', 120, 3)
    const stepped = cell('stepped', 120, 5)
    expect(nextMenuItem([a, wrapped, next], a, 'ArrowDown').name).toBe('next')
    expect(nextMenuItem([a, stepped, next], a, 'ArrowDown').name).toBe(
      'stepped'
    )
  })

  test('down from a short row crosses into the next section by column', () => {
    expect(move('facebook', 'ArrowDown')).toBe('tiktok')
    expect(
      nextMenuItem(
        [...products, cell('lone', 240, 44)].reverse(),
        products[2],
        'ArrowUp'
      ).name
    ).toBe('lone')
  })

  test('up mirrors down, and the last row stays put on down', () => {
    expect(move('pdf', 'ArrowUp')).toBe('tiktok')
    expect(move('tiktok', 'ArrowUp')).toBe('amazon')
    expect(move('amazon', 'ArrowUp')).toBe('amazon')
    expect(move('pdf', 'ArrowDown')).toBe('pdf')
  })

  test('home and end jump to the first and last item', () => {
    expect(move('pdf', 'Home')).toBe('amazon')
    expect(move('facebook', 'End')).toBe('markdown')
  })

  test('other keys and unfocused items are ignored', () => {
    expect(move('amazon', 'Enter')).toBeUndefined()
    expect(nextMenuItem(items, cell('outside', 0, 0), 'ArrowDown')).toBeNull()
  })
})
