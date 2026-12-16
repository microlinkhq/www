import React from 'react'
import { describe, expect, test, vi } from 'vitest'

import { renderMarkup } from '../../../../utils/render-markup'
import { brandToDesignMd } from 'helpers/design-md'
import stripe from '../../../../utils/fixtures/brand/stripe.com.json'

const query = vi.hoisted(() => ({ current: {} }))
vi.mock('components/hook/use-query-state', () => ({
  useQueryState: () => [query.current, () => {}]
}))

const { Results } = await import(
  '../../../../../src/components/pages/design-md/results'
)

const GROUPS = ['logo', 'colors', 'typography', 'layout', 'components']
const VIEWS = ['preview', 'design-md', 'json']

const nullFieldsOf = group =>
  Object.fromEntries(Object.keys(group).map(field => [field, null]))

const isRecord = value =>
  value !== null && typeof value === 'object' && !Array.isArray(value)

const nullLeavesOf = value => {
  if (Array.isArray(value) && value.every(isRecord)) {
    return value.map(nullLeavesOf)
  }
  if (!isRecord(value)) return null
  return Object.fromEntries(
    Object.entries(value).map(([field, nested]) => [
      field,
      nullLeavesOf(nested)
    ])
  )
}

const BRANDS = {
  'every group null': {
    colorScheme: 'light',
    ...Object.fromEntries(GROUPS.map(group => [group, null]))
  },
  ...Object.fromEntries(
    GROUPS.map(group => [
      `every ${group} field null`,
      { ...stripe, [group]: nullFieldsOf(stripe[group]) }
    ])
  ),
  ...Object.fromEntries(
    GROUPS.map(group => [
      `every leaf of ${group} null`,
      { ...stripe, [group]: nullLeavesOf(stripe[group]) }
    ])
  )
}

describe.each(Object.entries(BRANDS))('%s', (_, brand) => {
  test('writes a DESIGN.md with no null in it', () => {
    const markdown = brandToDesignMd(brand, 'https://acme.com')
    expect(markdown).toContain('# Acme')
    expect(markdown).not.toMatch(/null|undefined|NaN|Infinity/)
  })

  test.each(VIEWS)('renders the %s view', view => {
    query.current = { view }
    const html = renderMarkup(<Results brand={brand} url='https://acme.com' />)
    expect(html).toContain(`id="design-md-panel-${view}"`)
    if (view !== 'json') {
      expect(html).not.toMatch(/null|undefined|NaN|Infinity/)
    }
  })
})
