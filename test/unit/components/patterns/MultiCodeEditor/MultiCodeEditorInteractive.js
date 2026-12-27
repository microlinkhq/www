import React from 'react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import MultiCodeEditorInteractive from '../../../../../src/components/patterns/MultiCodeEditor/MultiCodeEditorInteractive'
import { mountInFakeDom } from '../../../../utils/fake-dom'
import { renderMarkup } from '../../../../utils/render-markup'

const { isSignedIn, request } = vi.hoisted(() => ({
  isSignedIn: vi.fn(() => false),
  request: vi.fn()
}))

vi.mock('helpers/session-request', async importOriginal => ({
  ...(await importOriginal()),
  isSignedIn
}))

vi.mock('helpers/microlink', () => ({ default: { request } }))

const RESPONSE = {
  body: new TextEncoder().encode('{}'),
  headers: { 'content-type': 'application/json' }
}

const EDITORS_ON_PAGE = 2

test('each editor on a page wires its view tabs to its own panel', () => {
  const html = renderMarkup(
    <>
      {Array.from({ length: EDITORS_ON_PAGE }, (_, index) => (
        <MultiCodeEditorInteractive
          key={index}
          mqlCode={{ url: 'https://example.com' }}
          defaultResponseData={RESPONSE}
        />
      ))}
    </>
  )
  const codeTabs = [
    ...html.matchAll(
      /<button[^>]*id="([^"]+)"[^>]*role="tab"[^>]*aria-selected="true"[^>]*aria-controls="([^"]+)"/g
    )
  ].map(([, id, controls]) => ({ id, controls }))
  const panels = [
    ...html.matchAll(
      /role="tabpanel"[^>]*id="([^"]+)"[^>]*aria-labelledby="([^"]+)"/g
    )
  ].map(([, id, labelledBy]) => ({ id, labelledBy }))

  expect(codeTabs).toHaveLength(EDITORS_ON_PAGE)
  expect(new Set(panels.map(({ id }) => id)).size).toBe(EDITORS_ON_PAGE)
  expect(panels).toEqual(
    codeTabs.map(({ id, controls }) => ({ id: controls, labelledBy: id }))
  )
})

test('shows no tabs and no tabpanel before the first response', () => {
  const html = renderMarkup(
    <MultiCodeEditorInteractive mqlCode={{ url: 'https://example.com' }} />
  )
  expect(html).not.toMatch(/role="tab(list|panel)?"/)
  expect(html).not.toContain('aria-labelledby')
})

const OPEN_IN_BROWSER = 'aria-label="Open API request in browser"'

test.each([
  [
    'a keyless example opens in the browser',
    { url: 'https://example.com' },
    true
  ],
  [
    'a keyed example does not, since a browser cannot send x-api-key',
    {
      apiKey: 'YOUR_API_TOKEN',
      url: 'https://example.com'
    },
    false
  ],
  [
    'an example that needs a key does not, even when it passes none',
    { url: 'https://example.com', network: 'https://example.com/*' },
    false
  ],
  [
    'a store that needs a proxy does not, since the API refuses it keyless',
    { url: 'https://www.amazon.de/dp/B0' },
    false
  ]
])('%s', (_, mqlCode, opens) => {
  const html = renderMarkup(
    <MultiCodeEditorInteractive
      mqlCode={mqlCode}
      defaultResponseData={RESPONSE}
    />
  )
  expect(html.includes(OPEN_IN_BROWSER)).toBe(opens)
})

test.each([
  ['no content type', {}],
  ['no headers', undefined]
])('renders a response with %s', (_, headers) => {
  const html = renderMarkup(
    <MultiCodeEditorInteractive
      mqlCode={{ url: 'https://example.com' }}
      defaultResponseData={{ ...RESPONSE, headers }}
    />
  )
  expect(html).toContain('role="tabpanel"')
})

const mount = element =>
  mountInFakeDom(element, {
    window: {
      matchMedia: () => ({ matches: true }),
      location: { search: '' },
      getComputedStyle: () => ({ 'font-size': '16px' })
    }
  })

const editor = url => (
  <MultiCodeEditorInteractive
    mqlCode={{ url }}
    defaultResponseData={RESPONSE}
  />
)

describe('the view a reader picked', () => {
  let page

  const toolbars = () =>
    page.all(node => node.attributes['aria-label'] === 'Code editor actions')

  const bodyTabs = () =>
    page.all(
      node => node.attributes.role === 'tab' && node.textContent === 'Body'
    )

  beforeEach(() => vi.useFakeTimers())

  afterEach(async () => {
    await page.unmount()
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  test('offers the language toolbar on the code view only', async () => {
    page = await mount(editor('https://example.com'))
    expect(toolbars()).toHaveLength(1)

    await page.click(bodyTabs()[0])
    expect(toolbars()).toHaveLength(0)
  })

  test('returns to the code when the example changes', async () => {
    page = await mount(editor('https://example.com'))
    await page.click(bodyTabs()[0])

    await page.rerender(editor('https://example.org'))
    expect(toolbars()).toHaveLength(1)
  })

  test('shows the code of the example it is on', async () => {
    const insideEditor = node =>
      node !== null &&
      (node.attributes?.role === 'application' || insideEditor(node.parentNode))
    const code = () => {
      const blocks = page.all(
        node => node.nodeName === 'CODE' && insideEditor(node)
      )
      expect(blocks).toHaveLength(1)
      return blocks[0].textContent
    }
    page = await mount(editor('https://example.com'))
    expect(code()).toContain('https://example.com')

    await page.rerender(editor('https://example.org'))
    expect(code()).toContain('https://example.org')
    expect(code()).not.toContain('https://example.com')
  })

  test('returns to the code when the language changes elsewhere', async () => {
    page = await mount(
      <>
        {editor('https://example.com')}
        {editor('https://example.org')}
      </>
    )
    await page.click(bodyTabs()[1])
    expect(toolbars()).toHaveLength(1)

    const [select] = page.all(
      node => node.attributes['aria-label'] === 'Select programming language'
    )
    await page.run(() =>
      page.props(select).onChange({ target: { value: 'cURL' } })
    )
    expect(toolbars()).toHaveLength(2)
  })
})

describe('running an example', () => {
  const NETWORK_EXAMPLE = {
    url: 'https://example.com',
    network: 'https://example.com/*'
  }

  let page

  const run = async mqlCode => {
    page = await mount(<MultiCodeEditorInteractive mqlCode={mqlCode} />)
    const [button] = page.all(
      node => node.attributes['aria-label'] === 'Execute code'
    )
    await page.click(button)
  }

  const promptShown = () =>
    page.all(node =>
      node.textContent?.includes('This example needs an API key.')
    ).length > 0

  beforeEach(() => {
    isSignedIn.mockReturnValue(false)
    request.mockReset().mockResolvedValue({
      response: {
        headers: new Headers({ 'content-type': 'application/json' }),
        body: {}
      }
    })
  })

  afterEach(async () => {
    await page.unmount()
    vi.unstubAllGlobals()
  })

  test('signed out, one that needs a key asks to sign in and sends nothing', async () => {
    await run(NETWORK_EXAMPLE)
    expect(promptShown()).toBe(true)
    expect(request).not.toHaveBeenCalled()
  })

  const shows = text =>
    page.all(node => node.textContent?.includes(text)).length > 0

  test.each([
    [
      'a keyed example offers a free key',
      NETWORK_EXAMPLE,
      'This example needs an API key.',
      'create a free one'
    ],
    [
      'an AI prompt asks for a paid plan, which a free key does not cover',
      { url: 'https://example.com', prompt: 'the price' },
      'This example needs a paid plan.',
      'see the plans'
    ]
  ])('signed out, %s', async (_, example, need, offer) => {
    await run(example)
    expect(shows(need)).toBe(true)
    expect(shows(offer)).toBe(true)
    expect(request).not.toHaveBeenCalled()
  })

  test('the paid prompt links to the pricing page', async () => {
    await run({ url: 'https://example.com', prompt: 'the price' })
    expect(
      page.all(node => node.attributes.href === '/pricing')
    ).not.toHaveLength(0)
  })

  test('signed out, any other failure shows the API answer', async () => {
    request.mockRejectedValue(
      Object.assign(new Error('nope'), { code: 'EINVALURL' })
    )
    await run({ url: 'https://example.com' })
    expect(promptShown()).toBe(false)
  })

  test('the code tab still shows the snippet after the prompt', async () => {
    await run(NETWORK_EXAMPLE)
    const [codeTab] = page.all(
      node => node.attributes.role === 'tab' && node.textContent === 'Code'
    )
    await page.click(codeTab)
    expect(promptShown()).toBe(false)
  })

  test.each([
    'https://www.amazon.de/dp/B0',
    'https://microlink.google/search?q=a'
  ])('signed out, %s asks to sign in and sends nothing', async url => {
    await run({ url })
    expect(promptShown()).toBe(true)
    expect(request).not.toHaveBeenCalled()
  })

  test('the prompt stays on the headers tab', async () => {
    await run(NETWORK_EXAMPLE)
    const [headersTab] = page.all(
      node => node.attributes.role === 'tab' && node.textContent === 'Headers'
    )
    await page.click(headersTab)
    expect(promptShown()).toBe(true)
  })

  test.each([
    ['signed out, a site that needs a key asks to sign in', false, true],
    ['signed in, the same failure shows the API answer', true, false]
  ])('%s', async (_, signedIn, prompts) => {
    isSignedIn.mockReturnValue(signedIn)
    request.mockRejectedValue(
      Object.assign(new Error('blocked'), { code: 'EPROXYNEEDED' })
    )
    await run({ url: 'https://example.com' })
    expect(request).toHaveBeenCalled()
    expect(promptShown()).toBe(prompts)
  })

  test('an account that cannot be reached says why and links to the dashboard', async () => {
    const message = 'Your Microlink account has no API keys yet.'
    isSignedIn.mockReturnValue(true)
    request.mockRejectedValue(
      Object.assign(new Error('refused'), {
        code: 'EACCOUNT',
        description: message
      })
    )
    await run({ url: 'https://example.com' })
    const [link] = page.all(
      node =>
        node.tagName === 'A' && /Open your dashboard/.test(node.textContent)
    )
    expect(link.attributes.href).toContain(
      'https://dashboard.microlink.io/login'
    )
    expect(page.all(node => node.textContent?.includes(message))).not.toEqual(
      []
    )
    expect(promptShown()).toBe(false)
  })

  test('signed in, one that needs a key runs', async () => {
    isSignedIn.mockReturnValue(true)
    await run(NETWORK_EXAMPLE)
    expect(promptShown()).toBe(false)
    expect(request).toHaveBeenCalledWith('https://example.com', {
      network: 'https://example.com/*'
    })
  })

  test('signed out, one that only shows a key still runs', async () => {
    await run({ url: 'https://example.com', apiKey: 'YOUR_API_TOKEN' })
    expect(promptShown()).toBe(false)
    expect(request).toHaveBeenCalledWith('https://example.com', {})
  })
})

describe('an example that names its SDK method', () => {
  const DATA = { emails: { selector: 'body', type: 'email' } }
  const EXAMPLE = {
    url: 'https://example.com',
    data: DATA,
    sdkMethod: 'metadata'
  }

  let page

  const pressButton = label =>
    page.click(page.all(node => node.attributes['aria-label'] === label)[0])

  beforeEach(async () => {
    request.mockReset().mockResolvedValue({
      response: {
        headers: new Headers({ 'content-type': 'application/json' }),
        body: {}
      }
    })
    page = await mount(<MultiCodeEditorInteractive mqlCode={EXAMPLE} />)
  })

  afterEach(async () => {
    await page.unmount()
    vi.unstubAllGlobals()
  })

  test('calls that method in the snippet', () => {
    expect(page.text()).toContain('await microlink.metadata(')
    expect(page.text()).not.toContain('sdkMethod')
  })

  test('leaves it out of the request', async () => {
    await pressButton('Execute code')
    expect(request).toHaveBeenCalledWith(EXAMPLE.url, { data: DATA })
  })

  test('leaves it out of the link that opens in the browser', async () => {
    window.open = vi.fn()
    await pressButton('Open API request in browser')
    const [[link]] = window.open.mock.calls
    expect([...new URL(link).searchParams.keys()]).toEqual(['url', 'data'])
  })
})
