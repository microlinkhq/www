import { describe, expect, test } from 'vitest'

import microlink from '../../src/helpers/microlink.js'
import {
  recordRequests,
  runSnippet,
  sdkDocs,
  sdkExamples,
  staticExamples
} from '../utils/sdk-examples.js'

const STATIC_EXAMPLES = {
  'getting-started/options.md': [
    "const markdown = await microlink.markdown('https://x.com/some/article'",
    "endpoint: 'https://microlink.internal.example.com'"
  ],
  'getting-started/overview.md': [
    "const createClient = require('microlink.io')",
    'apiKey: process.env.MICROLINK_API_KEY\n})',
    'export default {'
  ],
  'methods/pdf.md': ['https://app.example.com/invoices/42'],
  'methods/search/index.md': ['await first.next()', 'await result.markdown()'],
  'methods/video.md': ['await Promise.all(['],
  'methods/search/search.md': ['page.results[0]\n'],
  'methods/search/shopping.md': ['results.filter('],
  'methods/sitemap.md': ['for await (']
}

const docs = sdkDocs()

const examples = docs.flatMap(({ file, source }) =>
  sdkExamples(source).map((example, position) => ({
    id: `${file} #${position + 1}`,
    ...example
  }))
)

const PRO_HOST = 'pro.microlink.io'

const sentBy = requests =>
  requests.map(({ host, pathname, searchParams, headers }) => ({
    host: host === PRO_HOST ? 'api.microlink.io' : host,
    pathname,
    query: [...searchParams].map(pair => pair.join('=')).sort(),
    headers
  }))

describe('SDK docs examples', () => {
  test('every JavaScript example is runnable or listed as static', () => {
    const unexpected = docs.flatMap(({ file, source }) =>
      staticExamples(source)
        .filter(
          code => !STATIC_EXAMPLES[file]?.some(marker => code.includes(marker))
        )
        .map(code => `${file}: ${code.split('\n')[0]}`)
    )
    expect(unexpected).toEqual([])
  })

  test('every static entry still names a static example', () => {
    const stale = Object.entries(STATIC_EXAMPLES).flatMap(([file, markers]) => {
      const { source } = docs.find(doc => doc.file === file)
      const statics = staticExamples(source)
      return markers
        .filter(marker => !statics.some(code => code.includes(marker)))
        .map(marker => `${file}: ${marker}`)
    })
    expect(stale).toEqual([])
  })

  test.each(examples)('$id holds no real functions', ({ mqlCode }) => {
    expect(() => structuredClone(mqlCode)).not.toThrow()
  })

  test('the Run button reads every SdkExample tag', () => {
    for (const { file, source } of docs) {
      expect(sdkExamples(source).length, file).toBe(
        source.split('<SdkExample ').length - 1
      )
    }
  })

  test.each(examples)(
    '$id sends the request its snippet sends',
    async ({ code, mqlCode }) => {
      const { url, ...options } = mqlCode
      const snippet = await runSnippet(code)
      const run = await recordRequests(() => microlink.request(url, options))
      expect(snippet, 'Run sends one request').toHaveLength(1)
      expect(sentBy(run)).toEqual(sentBy(snippet))
    }
  )
})

describe('the SDK example runner', () => {
  const REQUEST = "await microlink.metadata('https://example.com')"

  test.each([
    ['throws before any request', "throw new TypeError('boom')"],
    ['uses a name the reader lacks', `${REQUEST}\nmissing()`],
    ['throws after its request', `${REQUEST}\nnull.title`]
  ])('fails a snippet that %s', async (_, code) => {
    await expect(runSnippet(code)).rejects.toThrow()
  })

  test('counts a request made after reading the reply', async () => {
    const code = [
      `const { image } = ${REQUEST}`,
      'const [first] = image.sizes',
      "console.log('' + first.url, Object.values(first))",
      'for (const size of image.sizes) await size',
      REQUEST
    ].join('\n')
    await expect(runSnippet(code)).resolves.toHaveLength(2)
  })

  test.each([
    ['a copy of a wrapped example', '```js\nfirst\n```'],
    ['a tilde fence', '~~~js\nsecond\n~~~'],
    ['a longer fence with a title', '````javascript title\nthird\n````'],
    ['an indented fence', '   ```js\n   fourth\n   ```'],
    ...['jsx', 'mjs', 'cjs', 'ts', 'tsx'].map(language => [
      `a ${language} fence`,
      `\`\`\`${language}\nother\n\`\`\``
    ])
  ])('finds %s outside a wrapper', (_, bare) => {
    const wrapped =
      "<SdkExample mqlCode={{ url: 'a' }}>\n\n```js\nfirst\n```\n\n</SdkExample>\n"
    expect(staticExamples(wrapped)).toEqual([])
    expect(staticExamples(`${wrapped}\n${bare}\n`)).toHaveLength(1)
  })

  test('records the headers a snippet forwards to the page', async () => {
    const [request] = await runSnippet(
      "await microlink.metadata('https://example.com', { headers: { 'x-api-header-cookie': 'a=1' } })"
    )
    expect(request.headers).toEqual([['x-api-header-cookie', 'a=1']])
  })
})
