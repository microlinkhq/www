import { describe, expect, test } from 'vitest'

import {
  aloneScript,
  hostOf,
  replyKey
} from '../../../../../../src/components/pages/home/agent-hero/alone-script'
import recorded from '../../../../../../src/components/pages/home/agent-hero/alone-replies.json'
import {
  PRODUCT_EXAMPLES,
  PROVIDER_EXAMPLES
} from '../../../../../../src/components/pages/home/agent-hero/examples'
import { demoPick } from '../../../../../../src/components/pages/home/hero/constants'

const EXAMPLE_PROMPTS = [...PROVIDER_EXAMPLES, ...PRODUCT_EXAMPLES].map(
  ({ prompt }) => prompt
)

describe('aloneScript', () => {
  test.each(EXAMPLE_PROMPTS)('"%s" plays a recorded reply', prompt => {
    const script = aloneScript({}, prompt)
    expect(script.recorded).toBe(true)
    expect(script.reply.length).toBeGreaterThan(0)
    script.reply.forEach(paragraph => expect(paragraph).not.toMatch(/\]\(/))
  })

  test('finds the recording whatever the case or trailing slash', () => {
    expect(replyKey(' Take screenshot of Apple.com/ ')).toBe(
      'take screenshot of apple.com'
    )
    expect(aloneScript({}, 'Take screenshot of apple.com/').recorded).toBe(true)
  })

  test('a failed fetch keeps the status the agent got', () => {
    const { steps } = aloneScript({}, demoPick('extract').prompt)
    expect(steps[0]).toMatchObject({
      tool: 'fetch',
      target: 'amazon.com',
      status: 'HTTP 503'
    })
  })

  test.each(['screenshot', 'animated', 'pdf', 'lighthouse'])(
    'an unrecorded %s prompt says it has no browser and fetches nothing',
    vertical => {
      const script = aloneScript(
        { vertical, fullUrl: 'https://example.com' },
        'something nobody recorded'
      )
      expect(script).toMatchObject({ recorded: false, steps: [] })
      expect(script.reply[0]).toContain('I can’t do that here')
    }
  )

  test('any other unrecorded prompt fetches the page as text', () => {
    const script = aloneScript(
      { vertical: 'markdown', fullUrl: 'https://www.example.com/a' },
      'something nobody recorded'
    )
    expect(script.recorded).toBe(false)
    expect(script.steps).toEqual([
      { tool: 'fetch', target: 'example.com', status: null, count: 1 }
    ])
    expect(script.reply[0]).toContain('example.com')
  })

  test.each(['constructor', '__proto__', 'toString'])(
    'ignores Object.prototype key "%s" instead of returning a broken reply',
    prompt => {
      const script = aloneScript(
        { vertical: 'markdown', fullUrl: 'https://example.com' },
        prompt
      )
      expect(script.recorded).toBe(false)
      expect(Array.isArray(script.steps)).toBe(true)
      expect(Array.isArray(script.reply)).toBe(true)
    }
  )

  test('the recording names its model and date', () => {
    expect(recorded.model).toMatch(/^Claude /)
    expect(recorded.recorded).toMatch(/^\d{4}-\d{2}-\d{2}$/)
  })
})

describe('hostOf', () => {
  test('drops the protocol, www and path', () => {
    expect(hostOf('https://www.apple.com/iphone')).toBe('apple.com')
  })

  test('returns the input when it is not a URL', () => {
    expect(hostOf('not a url')).toBe('not a url')
  })
})
