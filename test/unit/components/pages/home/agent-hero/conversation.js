import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, test, vi } from 'vitest'

import { Conversation } from '../../../../../../src/components/pages/home/agent-hero/conversation'
import { ExampleList } from '../../../../../../src/components/pages/home/agent-hero/example-list'
import {
  BotResult,
  toolName
} from '../../../../../../src/components/pages/home/agent-hero/bot-result'
import {
  AGENT_CYCLE,
  PRODUCT_EXAMPLES,
  PROVIDER_EXAMPLES,
  activeExample
} from '../../../../../../src/components/pages/home/agent-hero/examples'
import {
  demoPick,
  derive
} from '../../../../../../src/components/pages/home/hero/constants'
import { aloneScript } from '../../../../../../src/components/pages/home/agent-hero/alone-script'

vi.mock('helpers/gtag', () => ({ trackEvent: () => {} }))
vi.mock('components/elements/Link', () => ({
  Link: ({ href, children }) => <a href={href}>{children}</a>
}))
vi.mock('components/pages/home/agent-hero/alone-view', () =>
  import('components/pages/home/agent-hero/alone-view?css-prop')
)
vi.mock('components/pages/home/output', async importOriginal => ({
  ...(await importOriginal()),
  default: () => <div data-output />
}))
vi.mock('components/pages/home/hero/result-contents', () => ({
  ErrorContent: () => <div data-error />,
  RateLimitedContent: () => <div data-rate-limited />
}))

const ASKED = 'take screenshot of apple.com'
const D = derive(ASKED)

const render = (enabled, req = { status: 'success', D, body: {} }) =>
  renderToStaticMarkup(
    <Conversation asked={ASKED} req={req} enabled={enabled} onToggle={() => {}}>
      <input aria-label='composer' />
    </Conversation>
  )

const count = (html, text) => html.split(text).length - 1

describe('Conversation', () => {
  test('without Microlink, the agent says it cannot and shows no result', () => {
    const html = render(false)
    expect(html).toContain('aria-checked="false"')
    expect(html).toContain(ASKED)
    expect(html).toContain('take screenshots here.')
    expect(html).toContain('Start of a real Claude')
    expect(html).not.toContain('data-output')
  })

  test('with Microlink, the same prompt gets the tool result', () => {
    const html = render(true)
    expect(html).toContain('aria-checked="true"')
    expect(html).toContain('<a href="/integrations">Microlink MCP</a>')
    expect(html).toContain(ASKED)
    expect(html).toContain('microlink_screenshot')
    expect(html).toContain('Here’s the screenshot of apple.com.')
    expect(html).toContain('data-output')
    expect(html).not.toContain('take screenshots here.')
  })

  test.each([
    ['loading', 'Using', 'data-output'],
    ['error', 'Failed', 'data-output'],
    ['rate-limited', 'Limit reached', 'data-output']
  ])('a %s request says so and shows no result', (status, note, absent) => {
    const html = render(true, { status, D })
    expect(html).toContain(note)
    expect(html).not.toContain(absent)
  })

  test('shows the tool running until the reply is due', () => {
    const html = renderToStaticMarkup(
      <BotResult req={{ status: 'success', D, body: {} }} replied={false} />
    )
    expect(html).toContain('Using')
    expect(html).not.toContain('Here’s')
    expect(html).not.toContain('data-output')
  })

  test('keeps the prompt input in both modes', () => {
    expect(render(false)).toContain('aria-label="composer"')
    expect(render(true)).toContain('aria-label="composer"')
  })

  test('lists every provider and product once and marks the one on screen', () => {
    const html = renderToStaticMarkup(
      <ExampleList current={D} onPick={() => {}} />
    )
    expect(count(html, '<button')).toBe(
      PROVIDER_EXAMPLES.length + PRODUCT_EXAMPLES.length
    )
    ;[...PROVIDER_EXAMPLES, ...PRODUCT_EXAMPLES].forEach(({ label }) =>
      expect(html).toContain(`${label}</button>`)
    )
    expect(count(html, 'aria-current="true"')).toBe(1)
    expect(activeExample(D)).toBe('screenshot')
  })

  test('a provider demo marks the provider, not its product', () => {
    const amazon = PROVIDER_EXAMPLES.find(({ key }) => key === 'amazon')
    expect(activeExample(derive(demoPick(amazon.demo).prompt))).toBe('amazon')
  })

  test('names a real Microlink tool for every product', () => {
    expect(toolName('animated')).toBe('microlink_screenshot')
    expect(toolName('pdf')).toBe('microlink_pdf')
    expect(toolName('text')).toBe('microlink_extract')
  })
})

describe('examples', () => {
  test.each(AGENT_CYCLE)(
    '"%s" is a prompt the agent alone refuses without trying',
    prompt => {
      const script = aloneScript(derive(prompt), prompt)
      expect(script).toMatchObject({ recorded: true, steps: [] })
      expect(script.reply[0]).toMatch(/^I can['’]t /)
    }
  )
})
