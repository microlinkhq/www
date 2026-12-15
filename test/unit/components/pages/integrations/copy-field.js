import React from 'react'
import { describe, expect, test } from 'vitest'

import { CopyField } from '../../../../../src/components/pages/integrations/copy-field'
import { renderMarkup } from '../../../../utils/render-markup'

describe('integrations copy field', () => {
  test('the whole field is one button that names what it copies', () => {
    const html = renderMarkup(
      <CopyField label='Microlink setup prompt' value='Set up Microlink' />
    )
    expect(html.match(/<button[\s>]/g)).toHaveLength(1)
    expect(html).toContain('type="button"')
    expect(html).toContain('aria-label="Copy Microlink setup prompt"')
    expect(html).toContain('>Set up Microlink</code>')
    expect(html).toContain('lucide-copy')
    expect(html).not.toMatch(/>Copy(ied)?</)
    expect(html).not.toContain('disabled')
  })

  test('the copied announcement lives outside the button, in a polite live region', () => {
    const html = renderMarkup(<CopyField label='x' value='y' />)
    expect(html.indexOf('role="status"')).toBeGreaterThan(
      html.indexOf('</button>')
    )
    expect(html).toContain('aria-live="polite"')
  })
})
