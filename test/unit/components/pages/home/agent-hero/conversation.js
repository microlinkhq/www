import { readFileSync } from 'node:fs'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, test, vi } from 'vitest'

import {
  AloneView,
  aloneTimeline
} from '../../../../../../src/components/pages/home/agent-hero/alone-view'
import { Conversation } from '../../../../../../src/components/pages/home/agent-hero/conversation'
import { ExampleList } from '../../../../../../src/components/pages/home/agent-hero/example-list'
import {
  BotResult,
  replyFor,
  toolName
} from '../../../../../../src/components/pages/home/agent-hero/bot-result'
import {
  AGENT_CYCLE,
  PRODUCT_EXAMPLES,
  PROVIDER_EXAMPLES,
  activeExample
} from '../../../../../../src/components/pages/home/agent-hero/examples'
import heroDemoRequests from '../../../../../../src/components/pages/home/hero-demo-requests'
import {
  demoPick,
  derive
} from '../../../../../../src/components/pages/home/hero/constants'
import { aloneScript } from '../../../../../../src/components/pages/home/agent-hero/alone-script'
import { PRODUCTS } from '../../../../../../src/data/products'

const MCP_DOCS = readFileSync(
  new URL(
    '../../../../../../src/content/docs/api/getting-started/mcp.md',
    import.meta.url
  ),
  'utf8'
)
const DOCUMENTED_MCP_TOOLS = new Set(
  Array.from(MCP_DOCS.matchAll(/\*\*(microlink_\w+)\*\*/g), ([, name]) => name)
)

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

const FOUND_DATA = {
  screenshot: { screenshot: { url: '/shot.png' } },
  animated: { screenshot: { animated: { url: '/shot.mp4' } } },
  pdf: { pdf: { url: '/page.pdf' } },
  brand: { brand: { logo: { icon: { url: '/icon.png' } } } },
  markdown: { markdown: '# Title' },
  html: { html: '<p>html</p>' },
  text: { text: 'plain text' },
  technologies: { insights: { technologies: [{ name: 'React' }] } },
  function: { function: { value: 'returned' } },
  video: { video: { url: '/clip.mp4' } },
  audio: { audio: { url: '/song.mp3' } },
  extract: { title: 'A product' },
  sitemap: { urls: [{ loc: 'https://example.com/a' }] }
}

const ASKED = 'take screenshot of apple.com'
const D = derive(ASKED)

const render = (
  enabled,
  req = { status: 'success', D, body: { data: FOUND_DATA.screenshot } }
) =>
  renderToStaticMarkup(
    <Conversation asked={ASKED} req={req} enabled={enabled} onToggle={() => {}}>
      <input aria-label='composer' />
    </Conversation>
  )

const count = (html, text) => html.split(text).length - 1

describe('Conversation', () => {
  test('without Microlink, the agent says it cannot and shows no result', () => {
    const html = render(false)
    expect(html).toContain('data-mode="alone"')
    expect(html).toContain('aria-checked="false"')
    expect(html).toContain('Not connected')
    expect(html).toContain(ASKED)
    expect(html).toContain('take screenshots here.')
    expect(html).toContain('Start of a real Claude')
    expect(html).not.toContain('data-output')
  })

  test('with Microlink, the same prompt gets the tool result', () => {
    const html = render(true)
    expect(html).toContain('data-mode="microlink"')
    expect(html).toContain('aria-checked="true"')
    expect(html).toContain('Connected')
    expect(html).toContain('<a href="/integrations">Microlink MCP</a>')
    expect(html).toContain(ASKED)
    expect(html).toContain('microlink_screenshot')
    expect(html).toContain('Here’s the screenshot of apple.com.')
    expect(html).toContain('data-output')
    expect(html).not.toContain('take screenshots here.')
  })

  test.each([
    ['loading', 'Using', null, 'data-output'],
    [
      'error',
      'Failed',
      'Microlink returned an error for this page.',
      'data-output'
    ],
    [
      'rate-limited',
      'Limit reached',
      'The free daily limit for this demo is used up.',
      'data-output'
    ]
  ])(
    'a %s request says so and shows no result',
    (status, note, reply, absent) => {
      const html = render(true, { status, D })
      expect(html).toContain(note)
      if (reply) expect(html).toContain(reply)
      expect(html).not.toContain(absent)
    }
  )

  test('omits the output attachment when a success request has no body yet', () => {
    const html = renderToStaticMarkup(
      <BotResult req={{ status: 'success', D }} replied />
    )
    expect(html).toContain('Here’s the screenshot of apple.com.')
    expect(html).not.toContain('data-output')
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

  test('a provider demo marks the provider unless a specific example key is selected', () => {
    const amazon = PROVIDER_EXAMPLES.find(({ key }) => key === 'amazon')
    const amazonRun = derive(demoPick(amazon.demo).prompt)
    expect(activeExample(amazonRun)).toBe('amazon')
    expect(activeExample(amazonRun, 'extract')).toBe('extract')
  })

  test('hides tool call and reply when an initial request is cancelled to idle', () => {
    const html = renderToStaticMarkup(
      <BotResult req={{ status: 'idle', D }} replied />
    )
    expect(html).toBe('')
  })

  test('names a real documented Microlink MCP tool and custom reply for every product', () => {
    for (const vertical of Object.keys(PRODUCTS)) {
      expect(DOCUMENTED_MCP_TOOLS.has(toolName(vertical)), vertical).toBe(true)
      const reply = replyFor({
        status: 'success',
        D: { vertical, fullUrl: 'https://example.com' },
        body: { data: FOUND_DATA[vertical] }
      })
      expect(reply).toMatch(/^(Here|I ran)/)
      expect(reply).not.toBe('Here’s the result from example.com.')
    }
    expect(
      replyFor({
        status: 'success',
        D: { vertical: 'unknown', fullUrl: 'https://example.com' }
      })
    ).toBe('Here’s the result from example.com.')
    expect(toolName('animated')).toBe('microlink_screenshot')
    expect(toolName('pdf')).toBe('microlink_pdf')
    expect(toolName('text')).toBe('microlink_extract')
  })

  test('a page with no video file says so and offers to film the page', () => {
    const D = derive('extract video of v0-kikofxcharts.vercel.app/charts')
    expect(
      replyFor({ status: 'success', D, body: { data: { video: null } } })
    ).toBe(
      'I couldn’t find a video file on v0-kikofxcharts.vercel.app. To film the page itself, ask for “record video of v0-kikofxcharts.vercel.app/charts”.'
    )
    expect(
      derive('record video of v0-kikofxcharts.vercel.app/charts')
    ).toMatchObject({
      vertical: 'animated',
      fullUrl: 'https://v0-kikofxcharts.vercel.app/charts'
    })
  })

  test('a page with no audio file, or an empty result of any other product, is not announced as found', () => {
    const fullUrl = 'https://example.com'
    expect(
      replyFor({
        status: 'success',
        D: { vertical: 'audio', fullUrl },
        body: { data: {} }
      })
    ).toBe('I couldn’t find an audio file on example.com.')
    expect(
      replyFor({
        status: 'success',
        D: { vertical: 'markdown', fullUrl },
        body: { data: {} }
      })
    ).toBe('I got nothing back from example.com.')
  })

  test('a prompt with no URL says an example page was used', () => {
    const reply = replyFor({
      status: 'success',
      D: derive('Video de fxreplay'),
      body: { data: { video: { url: 'https://cdn.example.com/clip.mp4' } } }
    })
    expect(reply).toBe(
      'I couldn’t read a public URL in your message, so I used an example page. Add one, like example.com, to use yours. Here’s the video from youtube.com.'
    )
    expect(
      replyFor({
        status: 'success',
        D: derive('take screenshot of localhost:3000'),
        body: { data: FOUND_DATA.screenshot }
      })
    ).toContain('I couldn’t read a public URL in your message')
    expect(
      replyFor({ status: 'error', D: derive('Video de fxreplay') })
    ).toContain('so I used an example page')
    expect(
      replyFor({
        status: 'success',
        D: derive('extract video of youtube.com/watch?v=dQw4w9WgXcQ'),
        body: { data: { video: { url: 'https://cdn.example.com/clip.mp4' } } }
      })
    ).toBe('Here’s the video from youtube.com.')
  })

  test('a search for another query says which saved query it shows', () => {
    const body = { data: { results: [] } }
    expect(
      replyFor({
        status: 'success',
        D: derive('search the web for fxreplay'),
        body
      })
    ).toBe(
      'This demo only searches saved queries, so these results are for “technical seo checklist”. Here are the results.'
    )
    expect(
      replyFor({
        status: 'success',
        D: derive('search google maps for pizza in lisbon'),
        body
      })
    ).toContain('“restaurants madrid”')
    expect(
      replyFor({
        status: 'success',
        D: derive(demoPick('search').prompt),
        body
      })
    ).toBe('Here are the results.')
  })

  test('words that name no product say a screenshot was taken instead', () => {
    expect(
      replyFor({
        status: 'success',
        D: derive('summarize example.com for me'),
        body: { data: FOUND_DATA.screenshot }
      })
    ).toBe(
      'I wasn’t sure what you wanted, so I took a screenshot. Here’s the screenshot of example.com.'
    )
  })

  test('a picked product is never reported as a guess', () => {
    expect(
      replyFor({
        status: 'success',
        D: derive('stripe.com pricing please', 'pdf'),
        body: { data: FOUND_DATA.pdf }
      })
    ).toBe('Here’s stripe.com as a PDF.')
  })

  test('the film suggestion keeps the address as typed, www included', () => {
    expect(
      replyFor({
        status: 'success',
        D: derive('extract video of www.example.org/watch'),
        body: { data: {} }
      })
    ).toContain('“record video of www.example.org/watch”')
  })

  test('without Microlink, an unrecorded prompt with no URL also says an example page was read', () => {
    const prompt = 'extract text of fxreplay'
    expect(aloneScript(derive(prompt), prompt).reply[0]).toMatch(
      /^I couldn’t read a public URL in your message, so I used an example page\..* Here is what I could read from en\.wikipedia\.org\./
    )
  })

  test('derives product demo availability from SNAPSHOT_DEMOS', () => {
    for (const example of PRODUCT_EXAMPLES) {
      const hasSnapshot = Object.hasOwn(
        heroDemoRequests.SNAPSHOT_DEMOS,
        example.vertical
      )
      expect(example.demo).toBe(hasSnapshot ? example.vertical : null)
      expect(example.provider).toBeNull()
    }
  })

  test('AloneView schedules step timings, shows counts and statuses, pluralizes overflow, and keeps unmatched delimiters', () => {
    expect(aloneTimeline([]).replyAt).toBe(0)
    expect(aloneTimeline([1, 2]).stepAt(1)).toBe(600)
    expect(aloneTimeline([1, 2]).replyAt).toBe(1500)
    expect(aloneTimeline([1, 2, 3, 4, 5]).replyAt).toBe(2700)

    const makeStep = i => ({
      tool: 'fetch',
      target: `host-${i}.com`,
      status: i === 1 ? 'HTTP 503' : null,
      count: i === 1 ? 2 : 1
    })
    const five = renderToStaticMarkup(
      <AloneView
        script={{
          recorded: false,
          steps: [1, 2, 3, 4, 5].map(makeStep),
          reply: ['**unmatched bold', '`unmatched code']
        }}
      />
    )
    expect(five).toContain('Fetched host-1.com ×2')
    expect(five).toContain('HTTP 503')
    expect(five).toContain('and 1 more step<')
    expect(five).toContain('**unmatched bold')
    expect(five).toContain('`unmatched code')

    const six = renderToStaticMarkup(
      <AloneView
        script={{
          recorded: false,
          steps: [1, 2, 3, 4, 5, 6].map(makeStep),
          reply: ['Matched **bold** and `code`.']
        }}
      />
    )
    expect(six).toContain('and 2 more steps<')
    expect(six).toContain('<b>bold</b>')
    expect(six).toContain('>code</code>')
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
