import { describe, expect, test } from 'vitest'

import {
  aspectRatioLabel,
  readTemplateParam,
  SIZE_PRESETS,
  templateHref,
  withTemplateParam
} from '../../../../../src/components/pages/html-to-image/shared'

describe('aspectRatioLabel', () => {
  test.each([
    [1600, 900, '16:9'],
    [1080, 1080, '1:1'],
    [1080, 1350, '4:5'],
    [1080, 1920, '9:16'],
    [1000, 1500, '2:3'],
    [1200, 630, '1.9:1'],
    [1200, 627, '1.9:1']
  ])('%i × %i is %s', (width, height, label) => {
    expect(aspectRatioLabel({ width, height })).toBe(label)
  })
})

describe('size presets', () => {
  test('every preset says where it is used', () => {
    for (const preset of SIZE_PRESETS) {
      expect(preset.use.length).toBeGreaterThan(10)
    }
  })
})

describe('template links', () => {
  test('a template link opens the tool with that template', () => {
    expect(templateHref('two-tone')).toBe(
      '/tools/html-to-image?template=two-tone#tool'
    )
  })

  test('reads the template from a query string', () => {
    expect(readTemplateParam('?template=launch&x=1')).toBe('launch')
    expect(readTemplateParam('')).toBe(null)
  })

  test('sets the template and keeps the rest of the URL', () => {
    expect(
      withTemplateParam(
        'https://microlink.io/tools/html-to-image?a=1#tool',
        'quote'
      )
    ).toBe('https://microlink.io/tools/html-to-image?a=1&template=quote#tool')
  })
})
