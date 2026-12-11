import { describe, expect, test } from 'vitest'

import {
  defaultToggleValues,
  isToggleChecked,
  isToggleDisabled,
  paramsQuery,
  toggleParams
} from '../../../src/helpers/option-toggles'

const TOGGLES = [
  {
    name: 'full',
    defaultValue: false,
    params: on => (on ? { screenshot: { fullPage: true } } : {}),
    disabledWhen: values => values.locked === true
  },
  {
    name: 'ads',
    defaultValue: true,
    params: on => (on ? {} : { adblock: false })
  },
  { name: 'locked', defaultValue: false, params: () => ({}) }
]

describe('defaultToggleValues', () => {
  test('maps every toggle to its default', () => {
    expect(defaultToggleValues(TOGGLES)).toEqual({
      full: false,
      ads: true,
      locked: false
    })
  })
})

describe('toggleParams', () => {
  test('keeps the base when nothing changes', () => {
    expect(
      toggleParams({ screenshot: true }, TOGGLES, defaultToggleValues(TOGGLES))
    ).toEqual({ screenshot: true })
  })

  test('an object option replaces a bare flag and merges into objects', () => {
    const values = { full: true, ads: false, locked: false }
    expect(toggleParams({ screenshot: true }, TOGGLES, values)).toEqual({
      screenshot: { fullPage: true },
      adblock: false
    })
    expect(
      toggleParams({ screenshot: { type: 'png' } }, TOGGLES, values)
    ).toEqual({ screenshot: { type: 'png', fullPage: true }, adblock: false })
  })

  test('null and arrays replace the base value instead of merging into it', () => {
    const replacing = [
      {
        name: 'swap',
        defaultValue: true,
        params: () => ({ screenshot: null, filter: ['b'] })
      }
    ]
    expect(
      toggleParams({ screenshot: { type: 'png' }, filter: ['a'] }, replacing, {
        swap: true
      })
    ).toEqual({ screenshot: null, filter: ['b'] })
  })

  test('skips a disabled toggle', () => {
    expect(
      toggleParams({}, TOGGLES, { full: true, ads: true, locked: true })
    ).toEqual({})
  })
})

describe('checked and disabled', () => {
  test('a disabled toggle reads unchecked', () => {
    const values = { full: true, ads: true, locked: true }
    expect(isToggleDisabled(TOGGLES[0], values)).toBe(true)
    expect(isToggleChecked(TOGGLES[0], values)).toBe(false)
    expect(isToggleChecked(TOGGLES[1], values)).toBe(true)
  })
})

describe('paramsQuery', () => {
  test('top-level true is a bare flag, the rest use dot notation', () => {
    expect(
      paramsQuery({
        palette: true,
        screenshot: { fullPage: true },
        adblock: false,
        colorScheme: 'dark',
        pdf: { margin: '1 cm' }
      })
    ).toBe(
      'palette&screenshot.fullPage=true&adblock=false&colorScheme=dark&pdf.margin=1%20cm'
    )
  })

  test('null and arrays are values, not nested params', () => {
    expect(paramsQuery({ filter: ['title', 'image'], waitFor: null })).toBe(
      'filter=title%2Cimage&waitFor=null'
    )
  })

  test('nothing is an empty query', () => {
    expect(paramsQuery({})).toBe('')
  })
})
