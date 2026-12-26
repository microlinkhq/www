import { describe, expect, test } from 'vitest'

import { buildSdkQuery } from '../../../../../src/components/patterns/NerdStats/NerdStats'

const URL = 'https://example.com'

describe('the SDK query shown in stats for nerds', () => {
  test('runs without a key', () => {
    expect(buildSdkQuery(URL, { screenshot: true }))
      .toBe(`import createClient from 'microlink.io'

const microlink = createClient()

const data = await microlink.screenshot('https://example.com')`)
  })

  test('names the key and never prints it', () => {
    const query = buildSdkQuery(URL, { apiKey: 'secret-key', screenshot: true })
    expect(query).toBe(`import createClient from 'microlink.io'

const microlink = createClient({ apiKey: process.env.MICROLINK_API_KEY })

const data = await microlink.screenshot('https://example.com')`)
    expect(query).not.toContain('secret-key')
    expect(buildSdkQuery('https://www.amazon.de/dp/B0', {})).toContain(
      'process.env.MICROLINK_API_KEY'
    )
  })
})
