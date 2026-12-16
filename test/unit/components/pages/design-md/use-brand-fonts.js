import { expect, test } from 'vitest'

import { fontStackOf } from '../../../../../src/components/pages/design-md/use-brand-fonts'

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

test('strips quotes a family name carries', () => {
  expect(fontStackOf([], 'My "Font"')).toContain('"My Font"')
})
