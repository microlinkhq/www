import { describe, expect, it } from 'vitest'

import { decodeEntities } from '../../../src/helpers/decode-entities'

describe('decodeEntities', () => {
  it('decodes named, decimal and hex entities', () => {
    expect(decodeEntities('&lt;a&gt; &quot;b&quot; &#39;c&#x27; &amp;')).toBe(
      '<a> "b" \'c\' &'
    )
  })

  it('decodes each reference once, as a browser reads an attribute', () => {
    expect(decodeEntities('a&#38;amp;b It&apos;s &#x26;lt; &#X41;')).toBe(
      "a&amp;b It's &lt; A"
    )
  })

  it('leaves a reference it does not know', () => {
    expect(decodeEntities('&copy; &constructor; &')).toBe(
      '&copy; &constructor; &'
    )
  })

  it('decodes astral code points and drops out-of-range ones', () => {
    expect(decodeEntities('&#x1F680;')).toBe('🚀')
    expect(decodeEntities('a&#x110000;b')).toBe('ab')
  })

  it('does not double-decode an escaped ampersand', () => {
    expect(decodeEntities('&amp;lt;')).toBe('&lt;')
  })
})
