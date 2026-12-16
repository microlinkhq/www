import { act, createElement } from 'react'
import { afterEach, expect, test, vi } from 'vitest'

import { createHeadlessRoot } from '../../../../utils/headless-root'
import {
  FONT_STATUS,
  fontStackOf,
  useBrandFonts
} from '../../../../../src/components/pages/design-md/use-brand-fonts'

const CSS_GENERIC_FAMILIES = [
  'serif',
  'sans-serif',
  'monospace',
  'cursive',
  'fantasy',
  'system-ui',
  'ui-serif',
  'ui-sans-serif',
  'ui-monospace',
  'ui-rounded',
  'emoji',
  'math',
  'fangsong',
  '-apple-system'
]

test('leads with the preview face, then the family and its fallbacks', () => {
  expect(
    fontStackOf([{ family: 'Inter', fallbacks: ['Helvetica Neue'] }], 'Inter')
  ).toBe('"Brand Preview Inter", "Inter", "Helvetica Neue", sans-serif')
})

test.each(CSS_GENERIC_FAMILIES)('keeps the %s keyword unquoted', keyword => {
  const stack = fontStackOf(
    [{ family: 'Brand', fallbacks: [keyword] }],
    'Brand'
  )
  expect(stack.split(', ')).toContain(keyword)
  expect(stack).not.toContain(`"${keyword}"`)
})

test('a generic keyword in any case stays unquoted', () => {
  expect(
    fontStackOf(
      [{ family: 'Brand', fallbacks: ['Sans-Serif', 'SYSTEM-UI'] }],
      'Brand'
    )
  ).toBe('"Brand Preview Brand", "Brand", Sans-Serif, SYSTEM-UI, sans-serif')
})

test('names each family once', () => {
  expect(
    fontStackOf(
      [{ family: 'Inter', fallbacks: ['Inter', 'sans-serif'] }],
      'Inter'
    )
  ).toBe('"Brand Preview Inter", "Inter", sans-serif')
})

test('strips quotes a family name carries', () => {
  expect(fontStackOf([], 'My "Font"')).toContain('"My Font"')
})

let root
let status
const loads = {}
const added = []
const deleted = []

class FakeFontFace {
  constructor (family, source, descriptors) {
    this.family = family
    this.source = source
    this.descriptors = descriptors
  }

  load () {
    const url = this.source.slice(5, -2)
    return new Promise((resolve, reject) => {
      loads[url] = { resolve: () => resolve(this), reject }
    })
  }
}

const Probe = ({ fonts }) => {
  status = useBrandFonts(fonts)
  return null
}

const mount = async (fonts, window = { FontFace: FakeFontFace }) => {
  root = createHeadlessRoot({
    window,
    document: {
      fonts: {
        add: face => added.push(face),
        delete: face => deleted.push(face)
      }
    }
  })
  await act(async () => root.render(createElement(Probe, { fonts })))
}

afterEach(async () => {
  if (!root) return
  await act(async () => root.unmount())
  root = undefined
  vi.unstubAllGlobals()
  added.length = 0
  deleted.length = 0
  for (const url of Object.keys(loads)) delete loads[url]
})

test('a family with no files is a system font', async () => {
  await mount([{ family: 'Arial' }])
  expect(status).toEqual({ Arial: FONT_STATUS.system })
})

test('a file with no url is not a file to load', async () => {
  await mount([{ family: 'Arial', files: [{ url: null, weight: 400 }] }])
  expect(status).toEqual({ Arial: FONT_STATUS.system })
})

test('a family loads when any of its files loads', async () => {
  await mount([
    {
      family: 'Inter',
      files: [{ url: 'a.woff2', weight: 400 }, { url: 'b.woff2' }]
    }
  ])
  expect(status).toEqual({ Inter: FONT_STATUS.loading })
  await act(async () => {
    loads['a.woff2'].reject(new Error('cors'))
    loads['b.woff2'].resolve()
  })
  expect(status).toEqual({ Inter: FONT_STATUS.loaded })
  expect(added.map(face => face.family)).toEqual(['Brand Preview Inter'])
  expect(added[0].descriptors).toEqual({ weight: 'normal', style: 'normal' })
})

test('a family fails when every file is refused', async () => {
  await mount([{ family: 'Inter', files: [{ url: 'a.woff2', weight: 700 }] }])
  await act(async () => loads['a.woff2'].reject(new Error('cors')))
  expect(status).toEqual({ Inter: FONT_STATUS.failed })
})

test('a late answer for the previous brand never overwrites the new one', async () => {
  const old = [{ family: 'Inter', files: [{ url: 'old.woff2' }] }]
  const next = [{ family: 'Inter', files: [{ url: 'new.woff2' }] }]
  await mount(old)
  await act(async () => root.render(createElement(Probe, { fonts: next })))
  await act(async () => loads['new.woff2'].reject(new Error('cors')))
  await act(async () => loads['old.woff2'].resolve())
  expect(status).toEqual({ Inter: FONT_STATUS.failed })
})

test('a browser without FontFace reports nothing', async () => {
  await mount([{ family: 'Inter', files: [{ url: 'a.woff2' }] }], {})
  expect(status).toEqual({})
})

test('a new brand retires the faces of the last one, including late ones', async () => {
  const old = [
    { family: 'Inter', files: [{ url: 'early.woff2' }, { url: 'late.woff2' }] }
  ]
  await mount(old)
  await act(async () => loads['early.woff2'].resolve())
  expect(added).toHaveLength(1)
  await act(async () =>
    root.render(createElement(Probe, { fonts: [{ family: 'Arial' }] }))
  )
  expect(deleted).toEqual(added)
  await act(async () => loads['late.woff2'].resolve())
  expect(added).toHaveLength(1)
})
