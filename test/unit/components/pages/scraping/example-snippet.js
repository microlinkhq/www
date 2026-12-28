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

describe.each(LIVE_EXAMPLES)('snippet for $id', example => {
  const { url, data, network, apiKey, meta, ...options } = example.request
  const { snippet } = toPanel(example)

  test('sends the request that is checked against the live API', async () => {
    const { client, log } = await runSnippet(snippet, example.response)
    const rest = Object.keys(options).length > 0 ? [options] : []
    const method = network ? client.network : client.extract
    expect(method).toHaveBeenCalledWith(url, network ?? data, ...rest)
    expect(log).toHaveBeenCalledWith(example.response)
  })

  test('shows the response that is checked against the live API', async () => {
    const comment = snippet.split('// → ')[1].replaceAll(/^\/\/ /gm, '')
    const shown = await new AsyncFunction(`return (${comment})`)()
    expect(shown).toEqual(example.response)
  })

  test('is already formatted, so the editor does not reflow it', async () => {
    expect((await prettier(snippet)).trim()).toBe(snippet)
  })
})
