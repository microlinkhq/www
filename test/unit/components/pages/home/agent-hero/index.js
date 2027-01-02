import React from 'react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import AgentHero from '../../../../../../src/components/pages/home/agent-hero/index'
import { AGENT_CYCLE } from '../../../../../../src/components/pages/home/agent-hero/examples'
import { REPLY_DELAY_MS } from '../../../../../../src/components/pages/home/agent-hero/use-reply-delay'
import { useSentInput } from '../../../../../../src/components/pages/home/agent-hero/use-sent-input'
import heroDemoRequests from '../../../../../../src/components/pages/home/hero-demo-requests'
import microlink from '../../../../../../src/helpers/microlink'
import { mountInFakeDom } from '../../../../../utils/fake-dom'

const { trackEvent } = vi.hoisted(() => ({ trackEvent: vi.fn() }))

vi.mock('helpers/gtag', () => ({ trackEvent }))
vi.mock('components/elements/Link', () => ({
  Link: ({ href, children }) => <a href={href}>{children}</a>
}))
vi.mock('components/pages/home/agent-hero/alone-view', () =>
  import('components/pages/home/agent-hero/alone-view?css-prop')
)
vi.mock('components/pages/home/output', async importOriginal => ({
  ...(await importOriginal()),
  default: ({ req }) => (
    <div data-output={req.D.vertical}>{req.body?.data?.title || ''}</div>
  )
}))
vi.mock('components/pages/home/hero/result-contents', () => ({
  ErrorContent: () => <div data-error />,
  RateLimitedContent: () => <div data-rate-limited />
}))

const { REQUEST_OPTS, SNAPSHOT_DEMOS } = heroDemoRequests

const STEP_MS = 20
const MAX_STEPS = 400
const IDLE_MS = 2000

const savedFile = path => {
  const key = path.match(/([\w-]+)\.json$/)[1]
  const demo = SNAPSHOT_DEMOS[key]
  return {
    apiUrl: microlink.apiUrl(demo.url, REQUEST_OPTS[demo.vertical]),
    body: { status: 'success', data: { title: `saved ${key}` } },
    headers: { 'server-timing': 'total;dur=1' }
  }
}

const answer = async path => ({ ok: true, json: async () => savedFile(path) })

let page
let live
let fetchedPaths

const createRange = () => ({
  setStart () {},
  setStartBefore () {},
  setStartAfter () {},
  selectNodeContents () {},
  collapse () {}
})

const mountAgentHero = async ({
  Component = AgentHero,
  fetch = path => {
    fetchedPaths.push(path)
    return answer(path)
  },
  window
} = {}) => {
  page = await mountInFakeDom(<Component />, {
    window: {
      location: { search: '', pathname: '/', hash: '' },
      history: { state: null, replaceState: () => {} },
      performance: globalThis.performance,
      setTimeout: globalThis.setTimeout,
      clearTimeout: globalThis.clearTimeout,
      requestAnimationFrame: run => setTimeout(run, 16),
      cancelAnimationFrame: id => clearTimeout(id),
      matchMedia: () => ({ matches: false }),
      navigator: {},
      Image: class {},
      NodeFilter: { SHOW_TEXT: 4 },
      getSelection: () => ({
        rangeCount: 0,
        removeAllRanges () {},
        addRange () {}
      }),
      fetch,
      ...window
    }
  })
  page.document.createRange = createRange
}

const editor = () => page.byLabel('Tell the agent what to do')
const sendButton = () => page.byLabel('Send')
const mcpSwitch = () => page.byLabel('Microlink MCP')
const editorText = () => editor().textContent.replace(/\u00a0/g, ' ')
const pill = label =>
  page.all(
    node =>
      node.nodeName === 'BUTTON' &&
      node.childNodes.at(-1)?.textContent === label
  )[0]

const until = async condition => {
  for (let step = 0; step < MAX_STEPS; step++) {
    if (condition()) return
    await page.wait(STEP_MS)
  }
  throw new Error(`condition never met; text is "${page.text()}"`)
}

const typeInEditor = async text => {
  await page.focus(editor())
  editor().textContent = text
  await page.input(editor())
}

beforeEach(() => {
  vi.useFakeTimers()
  trackEvent.mockClear()
  live = []
  fetchedPaths = []
  vi.spyOn(microlink, 'request').mockImplementation(
    url =>
      new Promise((resolve, reject) => {
        live.push({
          url,
          succeed: title => resolve({ status: 'success', data: { title } }),
          reject
        })
      })
  )
})

afterEach(async () => {
  await page.unmount()
  vi.restoreAllMocks()
  vi.useRealTimers()
})

describe('AgentHero interactions', () => {
  test('opens with an empty composer, disabled Send, and ignores Enter while empty', async () => {
    await mountAgentHero()
    await until(() => page.text().includes('saved screenshot'))
    expect(editorText()).toBe('')
    expect(page.props(sendButton()).disabled).toBe(true)
    expect(page.text()).toContain(AGENT_CYCLE[0])

    await page.focus(editor())
    await page.press(editor(), 'Enter')
    expect(live).toEqual([])
    expect(page.text()).toContain('saved screenshot')

    await typeInEditor('   ')
    await page.press(editor(), 'Enter')
    expect(live).toEqual([])
    expect(page.document.activeElement).toBe(editor())
  })

  test('focusing during attract-cycle deletion does not re-run the already displayed example', async () => {
    await mountAgentHero()
    await until(() => page.text().includes('saved screenshot'))
    await page.wait(5000)
    expect(page.text()).toContain('saved screenshot')
    await page.wait(5200)
    await page.focus(editor())
    expect(page.text()).not.toContain('Using')
    expect(page.text()).toContain('saved screenshot')
  })

  test('focusing before the initial example finishes loading still completes its request', async () => {
    vi.resetModules()
    const { default: FreshAgentHero } = await import(
      '../../../../../../src/components/pages/home/agent-hero/index'
    )
    let release
    let fetches = 0
    await mountAgentHero({
      Component: FreshAgentHero,
      fetch: path => {
        fetches += 1
        return new Promise(resolve => {
          release = () => resolve(answer(path))
        })
      }
    })
    await page.focus(editor())
    expect(fetches).toBeGreaterThanOrEqual(1)
    release()
    await until(() => page.text().includes('saved screenshot'))
    expect(page.text()).toContain('saved screenshot')
  })

  test('interrupting a picked example after a pending live request leaves Send enabled without replaying the prior reply', async () => {
    await mountAgentHero()
    await until(() => page.text().includes('saved screenshot'))

    await typeInEditor('take screenshot of slow.example.com')
    await page.press(editor(), 'Enter')
    expect(live).toHaveLength(1)

    await page.click(pill('PDF'))
    expect(editorText()).toBe('g')
    expect(page.text()).toContain('saved screenshot')
    expect(page.text()).not.toContain('Using')
    await page.focus(editor())
    expect(page.props(sendButton()).disabled).toBe(false)
  })

  test('focusing right after the attract loop finishes typing still requests the typed prompt', async () => {
    await mountAgentHero()
    await until(() => page.text().includes('saved screenshot'))
    await page.wait(10000)
    await until(() => editorText() === AGENT_CYCLE[1])
    await page.focus(editor())
    await page.wait(REPLY_DELAY_MS)
    expect(page.text()).toContain(AGENT_CYCLE[1])
    expect(page.text()).toContain('saved pdf')
  })

  test('pausing and resuming during the initial hold preserves the remaining 10s hold', async () => {
    await mountAgentHero()
    await until(() => page.text().includes('saved screenshot'))
    await page.wait(3000)
    page.document.hidden = true
    await page.fireOnDocument('visibilitychange')
    await page.wait(2000)
    page.document.hidden = false
    await page.fireOnDocument('visibilitychange')
    await page.wait(4000)
    expect(editorText()).toBe('')
    expect(page.text()).toContain(AGENT_CYCLE[0])
    await until(() => editorText() === AGENT_CYCLE[1])
    expect(editorText()).toBe(AGENT_CYCLE[1])
  })

  test('re-submitting the exact same prompt manually allocates a fresh turn and clears the composer', async () => {
    await mountAgentHero({ window: { matchMedia: () => ({ matches: true }) } })
    await until(() => page.text().includes('saved screenshot'))

    await typeInEditor('take screenshot of custom.example.com')
    await page.press(editor(), 'Enter')
    expect(live).toHaveLength(1)
    await page.run(() => live[0].succeed('first custom'))
    expect(editorText()).toBe('')
    const thread = page.all(node => 'data-mode' in node.attributes)[0]
      .childNodes[0]
    const firstTurn = thread.childNodes[0]

    await typeInEditor('take screenshot of custom.example.com')
    await page.press(editor(), 'Enter')
    expect(live).toHaveLength(2)
    expect(editorText()).toBe('')
    expect(thread.childNodes[0]).not.toBe(firstTurn)
  })

  test('a typed prompt reports what came back, once, and the examples that play alone report nothing', async () => {
    await mountAgentHero({ window: { matchMedia: () => ({ matches: true }) } })
    await until(() => page.text().includes('saved screenshot'))
    const resultEvents = () =>
      trackEvent.mock.calls.filter(([name]) => name === 'hero run result')
    expect(resultEvents()).toEqual([])

    await typeInEditor('Video de fxreplay')
    await page.press(editor(), 'Enter')
    await until(() => page.text().includes('saved video'))

    expect(page.text()).toContain('so I used an example page')
    expect(resultEvents()).toEqual([
      [
        'hero run result',
        expect.objectContaining({
          product: 'video',
          source: 'input',
          outcome: 'empty',
          ran_example: true,
          host: 'youtube.com',
          prompt: 'Video de fxreplay'
        })
      ]
    ])

    await typeInEditor('take screenshot of custom.example.com')
    await page.press(editor(), 'Enter')
    await page.run(() => {
      const error = new Error('timed out')
      error.code = 'ETIMEOUT'
      live[0].reject(error)
    })

    expect(resultEvents()).toHaveLength(2)
    expect(resultEvents()[1][1]).toMatchObject({
      product: 'screenshot',
      source: 'input',
      outcome: 'error',
      code: 'ETIMEOUT',
      ran_example: false,
      host: 'custom.example.com'
    })
  })

  test('picking an example pill reports its result as a menu run', async () => {
    await mountAgentHero({ window: { matchMedia: () => ({ matches: true }) } })
    await until(() => page.text().includes('saved screenshot'))

    await page.click(pill('PDF'))
    await until(() => page.text().includes('saved pdf'))

    expect(
      trackEvent.mock.calls.filter(([name]) => name === 'hero run result')
    ).toEqual([
      [
        'hero run result',
        expect.objectContaining({
          product: 'pdf',
          source: 'menu',
          ran_example: false,
          host: 'raycast.com'
        })
      ]
    ])
  })

  test('a run the visitor abandons by typing again reports nothing', async () => {
    await mountAgentHero({ window: { matchMedia: () => ({ matches: true }) } })
    await until(() => page.text().includes('saved screenshot'))

    await typeInEditor('take screenshot of slow.example.com')
    await page.press(editor(), 'Enter')
    await typeInEditor('x')
    await page.run(() => live[0].succeed('late'))

    expect(
      trackEvent.mock.calls.filter(([name]) => name === 'hero run result')
    ).toEqual([])
  })

  test('useSentInput keeps the composer open after autoTyping stops until the new run arrives', async () => {
    const run1 = { prompt: 'first' }
    const run2 = { prompt: 'second' }
    let current
    const Probe = props => {
      current = useSentInput(props)
      return <div data-sent={String(current.sent)} />
    }
    page = await mountInFakeDom(
      <Probe run={run1} typed='first' autoTyping={false} />
    )
    expect(current.sent).toBe(true)
    await page.rerender(<Probe run={run1} typed='s' autoTyping />)
    expect(current.sent).toBe(false)
    await page.rerender(<Probe run={run1} typed='second' autoTyping={false} />)
    expect(current.sent).toBe(false)
    await page.rerender(<Probe run={run2} typed='second' autoTyping={false} />)
    expect(current.sent).toBe(true)
  })

  test('precaches every AGENT_CYCLE demo including animated', async () => {
    vi.resetModules()
    const { default: FreshAgentHero } = await import(
      '../../../../../../src/components/pages/home/agent-hero/index'
    )
    await mountAgentHero({ Component: FreshAgentHero })
    await page.wait(IDLE_MS)
    const keys = fetchedPaths.map(path => path.match(/([\w-]+)\.json$/)[1])
    expect(keys).toContain('animated')
    expect(keys).toContain('pdf')
    expect(keys).toContain('screenshot')
  })

  test('clicking a product pill shows char 1 immediately, clears on send, and logs no provider', async () => {
    await mountAgentHero()
    await until(() => page.text().includes('saved screenshot'))

    await page.click(pill('PDF'))
    expect(editorText()).toBe('g')
    expect(trackEvent).toHaveBeenCalledWith('hero run request', {
      product: 'pdf',
      source: 'menu'
    })

    await until(
      () =>
        editorText() === '' &&
        page.text().includes('generate PDF of raycast.com')
    )
    await page.wait(REPLY_DELAY_MS)
    expect(page.text()).toContain('saved pdf')
    expect(page.props(sendButton()).disabled).toBe(true)
  })

  test('clicking the same example pill again still clears the composer after re-running', async () => {
    await mountAgentHero()
    await until(() => page.text().includes('saved screenshot'))

    await page.click(pill('Screenshot'))
    expect(editorText()).toBe('t')
    await until(() => editorText() === '')
    expect(page.props(sendButton()).disabled).toBe(true)
  })

  test('typing while a live request loads restores the previous bubble and keeps the typed text', async () => {
    await mountAgentHero()
    await until(() => page.text().includes('saved screenshot'))

    await typeInEditor('take screenshot of slow.example.com')
    await page.press(editor(), 'Enter')
    expect(live.map(({ url }) => url)).toEqual(['https://slow.example.com'])
    expect(page.text()).toContain('take screenshot of slow.example.com')

    await typeInEditor('x')
    expect(editorText()).toBe('x')
    expect(page.text()).toContain(AGENT_CYCLE[0])
    expect(page.text()).toContain('saved screenshot')
    expect(page.text()).not.toContain('take screenshot of slow.example.com')
  })

  test('clicking Lighthouse runs its example prompt even after typing a custom URL', async () => {
    await mountAgentHero({ window: { matchMedia: () => ({ matches: true }) } })
    await until(() => page.text().includes('saved screenshot'))

    await typeInEditor('take screenshot of custom.example.com')
    await page.click(pill('Lighthouse'))
    expect(live.map(({ url }) => url)).toEqual(['https://simonwillison.net'])
    expect(page.text()).toContain('run lighthouse audit of simonwillison.net')
    expect(editorText()).toBe('')
  })

  test('toggling Microlink MCP switches between tool output and the recorded reply without a delay', async () => {
    await mountAgentHero({ window: { matchMedia: () => ({ matches: true }) } })
    await until(() => page.text().includes('saved screenshot'))
    expect(mcpSwitch().attributes['aria-checked']).toBe('true')

    await page.click(mcpSwitch())
    expect(mcpSwitch().attributes['aria-checked']).toBe('false')
    expect(page.text()).toContain('take screenshots here.')
    expect(page.text()).not.toContain('saved screenshot')

    await page.click(pill('PDF'))
    expect(page.text()).toContain('generate PDF of raycast.com')
    await page.click(mcpSwitch())
    expect(page.text()).toContain('saved pdf')
    expect(page.text()).not.toContain('Using')
  })

  test('picking a product that shares a target with a provider keeps the product pill selected', async () => {
    await mountAgentHero({ window: { matchMedia: () => ({ matches: true }) } })
    await until(() => page.text().includes('saved screenshot'))

    await page.click(pill('Data extraction'))
    expect(pill('Data extraction').attributes['aria-current']).toBe('true')
    expect(pill('Amazon').attributes['aria-current']).toBe('false')

    await typeInEditor('extract product data of amazon.com/dp/0735211299')
    await page.press(editor(), 'Enter')
    expect(pill('Amazon').attributes['aria-current']).toBe('true')
    expect(pill('Data extraction').attributes['aria-current']).toBe('false')

    await page.click(pill('Data extraction'))
    expect(pill('Data extraction').attributes['aria-current']).toBe('true')

    await page.click(pill('Amazon'))
    expect(pill('Amazon').attributes['aria-current']).toBe('true')
    expect(pill('Data extraction').attributes['aria-current']).toBe('false')
  })

  test('re-selecting the same example with Microlink disconnected remounts the turn', async () => {
    await mountAgentHero({ window: { matchMedia: () => ({ matches: true }) } })
    await until(() => page.text().includes('saved screenshot'))
    await page.click(mcpSwitch())

    await page.click(pill('Amazon'))
    const thread = page.all(node => 'data-mode' in node.attributes)[0]
      .childNodes[0]
    const firstTurn = thread.childNodes[0]
    expect(firstTurn).toBeDefined()

    await page.click(pill('Amazon'))
    expect(thread.childNodes[0]).not.toBe(firstTurn)
  })

  test('reduced motion skips scheduling the reply delay timer and stays replied if motion is re-enabled', async () => {
    let reduced = true
    const scheduled = []
    await mountAgentHero({
      window: {
        matchMedia: () => ({ matches: reduced }),
        setTimeout: (fn, ms) => {
          scheduled.push(ms)
          return globalThis.setTimeout(fn, ms)
        }
      }
    })
    await until(() => page.text().includes('saved screenshot'))
    scheduled.length = 0
    await page.click(pill('PDF'))
    expect(scheduled).not.toContain(REPLY_DELAY_MS)
    expect(page.text()).toContain('saved pdf')

    reduced = false
    await page.click(mcpSwitch())
    await page.click(mcpSwitch())
    expect(page.text()).toContain('saved pdf')
    expect(page.text()).not.toContain('Using')
  })
})
