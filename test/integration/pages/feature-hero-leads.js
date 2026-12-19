import fs from 'node:fs'
import path from 'node:path'
import { expect, test } from 'vitest'

const read = file => fs.readFileSync(file, 'utf8').replace(/\s+/g, ' ')

const templateSlot = name => `\${${name}}`

const FEATURES_PAGES_DIR = 'src/pages/features'

const featureSharedFiles = () =>
  fs
    .readdirSync(FEATURES_PAGES_DIR)
    .filter(file => file.endsWith('.js'))
    .map(file => {
      const slug = file === 'index.js' ? 'features' : path.basename(file, '.js')
      return `src/components/pages/${slug}/shared.js`
    })
    .sort()

const LEADS = [
  [
    'src/components/pages/features/shared.js',
    "Whichever Microlink API your app or AI agent calls, the capabilities below come with it. They aren't tied to one product: every product inherits them from the platform."
  ],
  [
    'src/components/pages/adblock/shared.js',
    'Capture pages without ads or trackers, with common cookie banners dismissed. On by default, on every plan, so a plain request already comes back clean.'
  ],
  [
    'src/components/pages/antibot/shared.js',
    `Know who blocked a request and why, so your app or AI agent can pick the next step. Microlink detects antibot and CAPTCHA challenges from ${templateSlot(
      'PROVIDERS_COVERED'
    )} providers using response signals.`
  ],
  [
    'src/components/pages/automation/shared.js',
    'Get the page into the right state, then capture it. Set the device, wait, click and run scripts as declarative options on the same request.'
  ],
  [
    'src/components/pages/function/shared.js',
    'Write a function. Get a value. microlink.function() runs your JavaScript in a sandbox. The browser is optional and boots only when your code touches the page.'
  ],
  [
    'src/components/pages/headers/shared.js',
    'Reach pages behind a login without putting secrets in the URL. Pass cookies and tokens as x-api-header-* headers, and Microlink forwards them to the target fetch.'
  ],
  [
    'src/components/pages/isolation/shared.js',
    'Fetch the URLs your users or AI agents send, in isolation. Every call that renders gets its own browser context, destroyed after the response, and private or link-local targets are refused before navigation.'
  ],
  [
    'src/components/pages/proxy/shared.js',
    "When a site blocks a page's HTML, Microlink can retry the request through proxy tiers up to residential IPs. Any API key works, the free one included. No proxy list to manage."
  ],
  [
    'src/components/pages/scraping/shared.js',
    'Turn any URL into structured JSON for your app or AI agent. Point CSS selectors at the fields you need. Microlink fetches the page, runs a browser when the content is client-rendered, and returns typed data.'
  ],
  [
    'src/components/pages/ttl/shared.js',
    'Serve repeat requests from cache, free and instant. Set ttl with a humanized duration such as 1d on any request, and staleTtl keeps responses fast while a fresh copy is fetched.'
  ]
]

test('every feature page is in the hero lead list', () => {
  expect(featureSharedFiles()).toEqual(LEADS.map(([file]) => file).sort())
})

test.each(LEADS)('%s leads with what the reader does or gets', (file, lead) => {
  expect(read(file)).toContain(lead)
})

test('the isolation lead scopes the browser context to calls that render', () => {
  expect(read('src/components/pages/isolation/shared.js')).not.toMatch(
    /One browser context per call\./
  )
})
