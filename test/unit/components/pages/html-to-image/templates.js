import { describe, expect, test } from 'vitest'

import microlink from '../../../../../src/helpers/microlink'
import {
  MAX_REQUEST_URL_LENGTH,
  RENDER_URL,
  compressHtml,
  toQuery
} from '../../../../../src/helpers/html-to-image'
import { presetFor } from '../../../../../src/components/pages/html-to-image/shared'
import {
  DEFAULT_TEMPLATE,
  TEMPLATES
} from '../../../../../src/components/pages/html-to-image/templates'

describe('html to image templates', () => {
  test('every template has a unique value and label', () => {
    const values = TEMPLATES.map(({ value }) => value)
    const labels = TEMPLATES.map(({ label }) => label)
    expect(new Set(values).size).toBe(values.length)
    expect(new Set(labels).size).toBe(labels.length)
  })

  test('the default template is the first one', () => {
    expect(DEFAULT_TEMPLATE).toBe(TEMPLATES[0])
  })

  test.each(TEMPLATES)(
    '$label fits in one API request',
    async ({ html, options }) => {
      const query = toQuery(await compressHtml(html), options)
      expect(microlink.apiUrl(RENDER_URL, query).length).toBeLessThan(
        MAX_REQUEST_URL_LENGTH
      )
    }
  )

  test.each(TEMPLATES)('$label starts on a size preset', ({ options }) => {
    expect(presetFor(options)).toBeDefined()
  })

  test.each(TEMPLATES)(
    '$label has no script the firewall would block',
    ({ html }) => {
      expect(html).not.toMatch(/<script/i)
    }
  )

  test.each(TEMPLATES)('$label loads nothing from the network', ({ html }) => {
    expect(html).not.toMatch(/https?:\/\/|url\(/i)
  })
})
