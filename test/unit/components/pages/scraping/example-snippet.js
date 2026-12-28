import { describe, expect, test, vi } from 'vitest'

import { toPanel } from '../../../../../src/components/pages/scraping/example-snippet'
import { LIVE_EXAMPLES } from '../../../../../src/components/pages/scraping/examples'
import { prettier } from '../../../../../src/helpers/prettier'

const AsyncFunction = (async () => {}).constructor

const runSnippet = async (snippet, response) => {
  const client = {
    extract: vi.fn(async () => response),
    network: vi.fn(async () => response.network)
  }
  const log = vi.fn()
  const body = snippet.replace(/^import .*$/m, '')
  await new AsyncFunction('createClient', 'process', 'console', body)(
    () => client,
    { env: {} },
    { log }
  )
  return { client, log }
}

const PAGE = `https://example.com/${'a'.repeat(80)}`
const PATTERN = 'https://example.com/api/*'
const SHORT_PAGE = 'https://a.co'
const RULE = { selector: 'h1', attr: 'text' }

const EDGE_EXAMPLES = [
  {
    id: 'a network request with no options, on a short url',
    request: { url: SHORT_PAGE, network: PATTERN, meta: false },
    response: { network: [] }
  },
  {
    id: 'options on a short url',
    request: {
      url: SHORT_PAGE,
      click: 'button',
      data: { title: RULE },
      meta: false
    },
    response: { title: 'A title' }
  },
  {
    id: 'a network request with no options, on a long url',
    request: { url: PAGE, network: PATTERN, meta: false },
    response: { network: [] }
  },
  {
    id: 'rules and network together, with metadata',
    request: {
      url: PAGE,
      data: { title: RULE },
      network: PATTERN,
      meta: true
    },
    response: { title: 'A title' }
  },
  {
    id: 'quotes, backslashes and new lines',
    request: {
      url: "https://example.com/it's",
      data: {
        title: {
          selector: 'a[title="x"]',
          type: ['pattern', '^\\d+\\"$']
        },
        note: { selector: '[alt="it\'s"]', attr: 'a\nb' },
        label: { selector: "[a='1'][b='2'][c=\"3\"]" }
      },
      meta: false
    },
    response: { title: "it's", note: { line: 'a\u2028b' } }
  },
  {
    id: 'field names that cannot be variables',
    request: {
      url: PAGE,
      data: { 'og:title': RULE, '2x': RULE, default: RULE },
      meta: false
    },
    response: { 'og:title': 'a', '2x': 'b', default: 'c' }
  }
]

describe.each([...LIVE_EXAMPLES, ...EDGE_EXAMPLES])(
  'snippet for $id',
  example => {
    const { url, data, network, apiKey, meta, ...options } = example.request
    const { snippet } = toPanel(example)

    test('sends the request that is checked against the live API', async () => {
      const { client, log } = await runSnippet(snippet, example.response)
      const sent = {
        ...(data && network && { network }),
        ...options,
        ...(meta && { meta })
      }
      const rest = Object.keys(sent).length > 0 ? [sent] : []
      const method = data ? client.extract : client.network
      expect(method).toHaveBeenCalledWith(url, data ?? network, ...rest)
      expect(log).toHaveBeenCalledWith(example.response)
    })

    test('reads an API key only where the request needs one', () => {
      expect(snippet.includes('MICROLINK_API_KEY')).toBe(
        Boolean(apiKey || network)
      )
    })

    test('shows the response that is checked against the live API', async () => {
      const comment = snippet.split('// → ')[1].replaceAll(/^\/\/ /gm, '')
      const shown = await new AsyncFunction(`return (${comment})`)()
      expect(shown).toEqual(example.response)
    })

    test('is already formatted, so the editor does not reflow it', async () => {
      expect((await prettier(snippet)).trim()).toBe(snippet)
    })
  }
)

test('writes quotes and empty objects the way the editor keeps them', () => {
  const { snippet } = toPanel({
    request: {
      url: SHORT_PAGE,
      data: { title: { selector: 'a[title="x"]' } },
      meta: false
    },
    response: { title: {} }
  })
  expect(snippet).toContain('selector: \'a[title="x"]\'')
  expect(snippet).toContain('//   title: {}')
})
