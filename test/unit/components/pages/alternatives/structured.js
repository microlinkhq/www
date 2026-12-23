import { describe, expect, test, vi } from 'vitest'

import { ALTERNATIVES } from '../../../../../src/helpers/alternatives'

vi.mock('helpers/template', () => ({ template: value => value }))

const PRODUCT_SCHEMA_SLUGS = ['browserbase']

const modules = import.meta.glob(
  '../../../../../src/components/pages/*/shared.js'
)

const SLUGS = ALTERNATIVES.map(({ slug }) => slug)
  .filter(slug => !PRODUCT_SCHEMA_SLUGS.includes(slug))
  .sort()

const structuredOf = async slug => {
  const page = await modules[
    `../../../../../src/components/pages/${slug}/shared.js`
  ]()
  return JSON.stringify(page.STRUCTURED, null, 2)
}

describe('alternative page structured data', () => {
  test.each(SLUGS)('%s', async slug => {
    expect(await structuredOf(slug)).toMatchSnapshot()
  })
})
