import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import { describe, expect, test } from 'vitest'

const DATED_RECORDS = [
  'src/content/blog/',
  'src/content/fragments/changelog.md'
]

const METADATA_LANGUAGE_PAGES = 'src/components/pages/metadata/lang/'
const LANGUAGE_PAGE_PATTERNS = 'src/components/patterns/LangLandingPage/'

const LINK_PREVIEW_PAGE = 'src/pages/link-preview.js'

const CDN_HOSTED_ASSETS = /CDN-hosted|global CDN/i

const UNBACKED_CLAIMS = {
  'a browser launched per request': [
    /\bbrowser(?: instances?)?[\s-]+per[\s-]+(?:call|request)\b/i,
    /\b(?:fresh|ephemeral|isolated|dedicated) browser(?: instances?)?(?: that is)? (?:destroyed|for every (?:call|request))/i,
    /\b(?:runs?|gets?) (?:in )?its own (?:isolated |ephemeral )?browser(?: instance)?\b(?! context)/i,
    /\bin (?:an|one) (?:isolated|ephemeral) browser(?: instance)?\b(?! context)/i,
    /\bgives each call a fresh browser\b(?! context)/i,
    /\blaunches a fresh browser\b/i,
    /\bdoes not reuse browsers across calls\b/i,
    /\bboots an isolated instance\b/i,
    /\bfails closed before the browser starts\b/i,
    /\bFresh browser\. Closed network\b/i,
    /\btwo browsers\W+cookies never cross\b/i,
    /\bseparate browsers, nothing shared\b/i
  ],
  'every request rendered in a real browser': [
    /\bevery (?:Microlink )?(?:link preview )?(?:request|call)\b[^.]{0,40}\b(?:real|headless|managed) (?:browser|chrom)/i,
    /\bloads the page with a full\b[^.]{0,60}\bheadless browser\b/i,
    /\bMicrolink runs a full Chromium\b/i,
    /\bOnly on a cache miss\. Set a ttl and any repeat request for the same URL inside\b/i,
    /\bruns every request in\b/i,
    /\brenders every (?:request|call)\b/i,
    /\bFull headless browser execution means\b/i,
    /\bJavaScript always runs\b/i,
    /\bNothing degrades to a plain HTTP fetch\b/i
  ],
  'a waitFor parameter': [/\bwaitFor\b/],
  'Playwright or geolocation support': [
    /\bPuppeteer and Playwright capabilities\b/i,
    /\bgeolocation natively\b/i
  ],
  'a type action': [/\bClick, scroll, wait, type\b/i],
  'waitForSelector waiting for visibility': [/\bmatches a visible element\b/i],
  'function changing the capture': [
    /\bperform any browser action before the (?:screenshot|PDF)\b/i,
    /\bPuppeteer access before the PDF is printed\b/i,
    /\bUse function (?:as a|for) last[- ]resort\b/i,
    /\bReach for (?:<code>)?`?function`?(?:<\/code>)? (?:only after trying|when CSS)/i,
    /(?:screenshot|pdf): true,[\s\S]{0,60}?function: "[^"]*\.remove\(\)/
  ],
  'official SDKs in several languages': [
    /\bofficial SDKs for Node\.js\b/i,
    /\bSDKs for (?:JavaScript|every (?:major )?language)\b/i,
    /\bcomprehensive SDKs\b/i
  ],
  'PDF page count': [/\bPDFs?\b[^.]{0,40}\bpage count\b/i],
  'palette in the default response': [
    /\bdimensions,? (?:and )?(?:a )?dominant colou?r palette\b(?! with)/i,
    /\bfavicon, and dominant colou?r palette returned\b/i,
    /\bfavicon, colou?r palette, language\b/i
  ],
  'media and iframe in every embed response': [
    /\bbest image, video, audio, logo, and iframe\b/i
  ],
  'the fastest PDF API': [
    /\bfastest (?:URL to PDF|HTML to PDF|PDF generation)\b/i,
    /\bfaster than any alternative\b/i
  ],
  'an unmeasured token figure': [
    /\b20,000[- ](?:HTML )?tokens?\b/i,
    /\b5x more content\b/i
  ],
  'Markdown without navigation by default': [
    /\bMarkdown output strips navigation, ads, and boilerplate\b/i,
    /\bnavigation chrome, scripts, and styles are dropped\b/i,
    /\bconversion already drops scripts, styles and navigation chrome\b/i,
    /\bkeeps headings, lists and links while dropping navigation\b/i,
    /\bstrips navigation, scripts, and non-content elements\b/i,
    /\bAutomatically strip ads and navbars\b/i,
    /\b(?:removes?|strips?|drops?) (?:the )?(?:navigation|navbars?|nav|headers?)\b[^.;]{0,40}\bby default\b/i
  ],
  'a Vue embed SDK or a 10KB bundle': [
    /@microlink\/vue\b/i,
    /\bReact\s*(?:,|\/|or)\s*Vue,?\s*(?:\/|and|or)\s*vanilla\b/i,
    /<b>Vue<\/b>/,
    /\bFor React or Vue, drop in\b/i,
    /\b(?:ships three packages|All three are covered)\b/i,
    /(?:under |<)10\s?KB\b/i
  ],
  'response times on the status page': [
    /\bresponse times?\b[^.]{0,40}\bstatus page\b/i
  ],
  'scheduled monitoring': [
    /\bMonitor website performance automatically\b/i,
    /\bBegin monitoring web performance immediately\b/i
  ]
}

const RENDERED_SPACE = /\{' '\}|&nbsp;|\\u00a0|\s+/g

const toFlat = source => source.replace(RENDERED_SPACE, ' ')

const toProse = source =>
  toFlat(source.replace(/<\/?[A-Za-z][^>]*>/g, '').replace(/\*\*/g, ''))

const unbackedClaims = source => {
  const texts = [toProse(source), toFlat(source)]
  return Object.entries(UNBACKED_CLAIMS).flatMap(([claim, patterns]) => {
    const match = patterns
      .flatMap(pattern => texts.map(text => text.match(pattern)))
      .find(Boolean)
    return match ? [`${claim}: ${match[0]}`] : []
  })
}

const SOURCES = execFileSync('git', ['ls-files', '-z', '--', 'src'], {
  encoding: 'utf8'
})
  .split('\0')
  .filter(Boolean)
  .filter(file => !DATED_RECORDS.some(record => file.startsWith(record)))
  .map(file => ({ file, source: fs.readFileSync(file, 'utf8') }))

test('no page repeats a product claim the API does not back', () => {
  const found = SOURCES.flatMap(({ file, source }) =>
    unbackedClaims(source).map(claim => `${file}: ${claim}`)
  )
  expect(found).toEqual([])
})

test('metadata images and logos are not described as CDN-hosted', () => {
  const pages = SOURCES.filter(({ file }) =>
    [METADATA_LANGUAGE_PAGES, LANGUAGE_PAGE_PATTERNS].some(folder =>
      file.startsWith(folder)
    )
  )
  expect(pages.map(({ file }) => file)).toEqual(
    expect.arrayContaining([
      `${METADATA_LANGUAGE_PAGES}config/go.js`,
      `${METADATA_LANGUAGE_PAGES}landing.js`,
      `${LANGUAGE_PAGE_PATTERNS}lang-landing.js`,
      `${LANGUAGE_PAGE_PATTERNS}zero-infrastructure.js`
    ])
  )
  const found = pages.flatMap(({ file, source }) =>
    CDN_HOSTED_ASSETS.test(source) ? [file] : []
  )
  expect(found).toEqual([])
})

test.each([
  'Image and logo as absolute, CDN-hosted URLs',
  'Image and logo come back as absolute URLs on a global CDN.'
])('the CDN check catches: %s', copy => {
  expect(copy).toMatch(CDN_HOSTED_ASSETS)
})

test('the custom preview recipe asks for the palette it reads', () => {
  const source = fs.readFileSync(LINK_PREVIEW_PAGE, 'utf8')
  expect(source.match(/YOUR_URL&palette=true/g)).toHaveLength(2)
})

describe('the unbacked claim check', () => {
  test.each([
    'Microlink does not reuse browsers across calls.',
    'Each request boots an isolated instance, runs the job.',
    'One ephemeral browser per call. SSRF blocked before navigation.',
    'Each Microlink request runs in its own ephemeral browser that is destroyed when the response is sent.',
    'Every request runs in its own browser instance.',
    'Every request runs in an isolated browser instance to guarantee security.',
    'Dedicated browser instances per request.',
    'Microlink launches a fresh browser for every call.',
    'Every request runs in a real Chromium instance, so client-rendered apps return complete markup.',
    "Microlink{' '}<Link href='/markdown'>renders every request</Link> in a real browser",
    'The Markdown output strips navigation, ads, and boilerplate.',
    'Code blocks are preserved; navigation chrome, scripts, and styles are dropped.',
    'Microlink’s conversion already drops scripts, styles and navigation chrome, and adblock removes ads.',
    'Markdown keeps headings, lists and links while dropping navigation and ads, and uses fewer tokens than HTML.',
    'It strips navigation, scripts, and non-content elements automatically.',
    'Automatically strip ads and navbars. Copy, edit, or download instantly.',
    'Markdown removes navigation by default.',
    'Markdown strips navigation and footers by default.',
    'Use waitUntil and waitFor to block.',
    'Click, scroll, wait, type, set device and more.',
    'Integrate in minutes using official SDKs for Node.js, Python, Ruby, and Go.',
    'PDFs return title, author, and page count.',
    '<b>Images</b>: dimensions, dominant color palette.',
    'The fastest URL to PDF API',
    'A 20,000-token page becomes 4,000 tokens.',
    'Monitor website performance automatically.',
    "<Meta description='Explore the API reference, SDKs for every language, and snippets.' />",
    "<Diagram description='Public URLs get a fresh browser that is destroyed after the call.'>",
    'Every Microlink link preview request runs in a real headless browser.',
    'Two requests, two browsers. Cookies never cross.',
    'Every Microlink request boots a real browser, runs the page.',
    '## Use function as a last resort',
    'Pages that need rendering run in an isolated browser, every API key brings a residential proxy.',
    'Microlink gives each call a fresh browser and a 60-second ceiling.',
    'Microlink launches a fresh browser on each call.',
    'EFORBIDDENURL fails closed before the browser starts',
    'Fresh browser. Closed network.',
    '// → separate browsers, nothing shared',
    'A metadata API loads the page with a full headless browser and returns JSON.',
    'Unlike regex-based scrapers, Microlink runs a full Chromium headless browser.',
    'Only on a cache miss. Set a ttl and any repeat request for the same URL inside that window is served from the edge cache.',
    'Microlink runs every request in Chromium.',
    'Microlink renders every call.',
    'Full headless browser execution means React sites are captured correctly.',
    'JavaScript always runs',
    'Nothing degrades to a plain HTTP fetch behind your back.',
    'Complete Puppeteer and Playwright capabilities.',
    'Configure user agents and geolocation natively.',
    'Use waitForSelector to pause until a CSS selector matches a visible element.',
    'You can manipulate the DOM or perform any browser action before the screenshot.',
    'The function parameter gives you full Puppeteer access before the PDF is printed.',
    'Reach for `function` when CSS, `modules`, and `scripts` are no longer enough.',
    'Language-agnostic integration with comprehensive SDKs and documentation.',
    'High-resolution image, logo, favicon, and dominant color palette returned alongside the text.',
    'Returns title, description, image, logo, favicon, color palette, language, author.',
    'Every response includes the best image, video, audio, logo, and iframe available.',
    'Microlink converts HTML to PDF faster than any alternative.',
    '5x more content per context window',
    'Begin monitoring web performance immediately.',
    '5x&nbsp;more content per context window',
    '5x\\u00a0more content per context window',
    'Available for React, Vue, and Vanilla JavaScript.',
    'The `<Microlink>` React, Vue, or Vanilla component',
    'npm install @microlink/vue',
    'Cached documents return from the edge; see live response times on the status page.',
    'Live response times are published on the status page.',
    'Free tier, optional React / Vue / Vanilla JS SDK.',
    '<li><b>Vue</b>: <code>{\'<Microlink url="https://spotify.com/..." />\'}</code></li>',
    'For React or Vue, drop in the Microlink Embed SDK component instead.',
    'The SDK ships three packages with a unified surface.',
    'All three are covered on the link preview component page.',
    "the same {'<10KB'} bundle target",
    'Available for React and vanilla JavaScript, under 10KB, framework-agnostic.',
    "mqlCode={{ url: 'https://microlink.io', pdf: true, meta: false, function: \"({ page }) => page.evaluate(() => { document.querySelector('header')?.remove() })\" }}"
  ])('catches: %s', copy => {
    expect(unbackedClaims(copy)).not.toEqual([])
  })

  test.each([
    'Each request runs in its own browser context, destroyed after the response.',
    'Every request runs in an isolated browser context.',
    'One ephemeral browser context per call. SSRF blocked before navigation.',
    'Microlink gives each call a fresh browser context.',
    'Pages that need JavaScript run in a real Chromium instance.',
    'Use waitUntil, waitForSelector to wait for an element, or waitForTimeout for a fixed delay.',
    'Official SDKs for Python, Node.js, Go, Java, Ruby, Rust, .NET, PHP, and Elixir make Firecrawl a familiar default.',
    'Images return dimensions, plus a dominant color palette with palette=true.',
    'Images return dimensions and a dominant color palette with palette=true.',
    'Markdown drops markup, scripts and styles, so the same page costs about 80% fewer tokens than raw HTML.',
    'The Markdown output strips navigation when markdown.exclude is set to nav.',
    'Set markdown.exclude to nav and the Markdown output strips navigation elements.',
    'Navigation chrome is preserved; scripts are dropped.',
    'When markdown.exclude is set to nav, the Markdown output strips navigation.',
    'Markdown keeps the site footer links by default.',
    'The conversion drops scripts and styles and puts the page content first, then the site footer links.',
    'The navigation, sidebars, and footer around it are left out, so the Markdown is shorter.',
    'Remove cookie banners, navigation, footers, or any element you name before converting a page into Markdown.',
    'puppeteer: createBrowserContext() per job',
    'Check real-time availability on the status page.',
    'Copy a zero-dependency component for React, TypeScript, Vue, Angular, Svelte, Astro, or Vanilla JS.',
    'React, Vue or Angular apps paint an empty shell first.',
    'Metadata from React or Vue apps renders before extraction.',
    'The SDK is about 14-15KB gzipped plus React, ReactDOM and styled-components.',
    'A fresh browser has no cookies.',
    'Two proxies means two browsers.',
    'Only on a cache miss. Set a ttl and any repeat request for the same URL and function inside that window is served from the edge cache.',
    "mqlCode={{ url: 'https://microlink.io', function: \"({ page }) => page.evaluate(() => document.querySelectorAll('header').length)\", meta: false }}"
  ])('allows: %s', copy => {
    expect(unbackedClaims(copy)).toEqual([])
  })
})
