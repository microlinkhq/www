import { describe, expect, test } from 'vitest'

import { ORGANIZATION_SCHEMA } from '../../../../../src/components/pages/home/organization-schema'

describe('homepage Organization JSON-LD', () => {
  test('identifies Microlink with a description agents can quote', () => {
    expect(ORGANIZATION_SCHEMA).toMatchObject({
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: 'Microlink',
      url: 'https://microlink.io/'
    })
    expect(ORGANIZATION_SCHEMA.description.length).toBeGreaterThan(50)
    expect(ORGANIZATION_SCHEMA.description).not.toContain('—')
  })

  test('shares the @id every other page uses for the organization', () => {
    expect(ORGANIZATION_SCHEMA['@id']).toBe('https://microlink.io/about')
  })

  test('points sameAs and contact at real profiles and pages', () => {
    expect(ORGANIZATION_SCHEMA.sameAs).toContain(
      'https://github.com/microlinkhq'
    )
    expect(ORGANIZATION_SCHEMA.contactPoint.url).toBe(
      'https://microlink.io/contact'
    )
  })
})
