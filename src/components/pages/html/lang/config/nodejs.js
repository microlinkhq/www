import React from 'react'

import { Link } from 'components/elements/Link'
import { freeKeyQuestion } from 'components/patterns/LangLandingPage/free-key'

import { htmlLanding } from '../landing'

export default htmlLanding({
  lang: 'nodejs',
  meta: {
    title: 'Node.js HTML API: Get Rendered HTML from Any URL',
    description:
      'Get the fully rendered HTML of any URL in Node.js with a single HTTP request: real browser rendering, selector scoping, no headless browser to run. Free to start.'
  },
  article: {
    description:
      'A developer guide to getting the rendered HTML of any URL programmatically in Node.js over the Microlink REST API: request, selector scoping, JavaScript rendering, and framework integration without running a headless browser.',
    dependencies: 'Node.js 18+, global fetch only',
    keywords:
      'nodejs html api, html api, get html from url nodejs, render html api, scrape html nodejs, website to html nodejs'
  },
  howTo: {
    description:
      'Get the fully rendered HTML of any URL in Node.js with one HTTP request to the Microlink API in three steps.',
    client: 'fetch',
    steps: [
      {
        name: 'Send the request',
        text: 'Make an HTTP GET to api.microlink.io with the url and data.html.attr=html parameters.'
      },
      {
        name: 'Read the HTML',
        text: 'Decode the JSON response and read the rendered markup from data.html.'
      },
      {
        name: 'Use the HTML',
        text: 'Archive the page, serve it, or feed it to your parser of choice.'
      }
    ]
  },
  subtitle:
    'The rendered HTML API for Node.js apps and AI agents. Any URL, returned as HTML with one HTTP request. Real Chromium under the hood, none to maintain.',
  quickstart: {
    caption:
      'No package and no browser. The Microlink REST API renders any URL and returns the HTML with a single HTTP GET. Here it is with the global fetch that ships with Node.js 18+.',
    steps: [
      {
        title: 'Extract any URL',
        description:
          'A few lines with global fetch: no npm package, no Chromium download. Point it at a page and read the rendered HTML from the JSON response.',
        code: {
          language: 'js',
          title: 'fetch.mjs',
          source: `const params = new URLSearchParams({
  url: 'https://microlink.io',
  'data.html.attr': 'html'
})

const { data } = await fetch(\`https://api.microlink.io?\${params}\`)
  .then(res => res.json())

console.log(data.html.length)     // full rendered document
console.log(data.html.slice(0, 15)) // '<!DOCTYPE html>'`
        }
      },
      {
        title: 'Scope to a selector',
        description:
          'Return the whole document or only the subtree you need: smaller responses, less parsing and lower token cost downstream.',
        code: {
          language: 'js',
          title: 'selector.mjs',
          source: `const params = new URLSearchParams({
  url: 'https://microlink.io/blog',
  'data.html.attr': 'html',
  'data.html.selector': 'main' // only the <main> subtree
})

const { data } = await fetch(\`https://api.microlink.io?\${params}\`)
  .then(res => res.json())

// No nav, no footer, just the content you asked for
console.log(data.html)`
        }
      },
      {
        title: 'Render JavaScript pages',
        description:
          'Client-rendered apps only produce their markup after JavaScript runs. Prerender in a real browser and wait for it, still one request.',
        code: {
          language: 'js',
          title: 'spa.mjs',
          source: `const params = new URLSearchParams({
  url: 'https://app.example.com',
  'data.html.attr': 'html',
  prerender: 'true',          // render JS in a real browser first
  waitForSelector: 'h1'       // capture only when the content exists
})

const { data } = await fetch(\`https://api.microlink.io?\${params}\`)
  .then(res => res.json())

console.log(data.html)`
        }
      },
      {
        title: 'Serve the raw HTML',
        description:
          'Ask for embed=html and the API answers with text/html directly. Proxy it straight to a browser or write it to a file.',
        code: {
          language: 'js',
          title: 'raw.mjs',
          source: `const params = new URLSearchParams({
  url: 'https://microlink.io',
  'data.html.attr': 'html',
  embed: 'html' // respond with text/html, no JSON
})

const res = await fetch(\`https://api.microlink.io?\${params}\`)
const html = await res.text() // ready to serve or store`
        }
      }
    ]
  },
  framework: {
    caption:
      'A route handler, an Express endpoint, or a page archiver: the same request becomes your own rendering endpoint.',
    examples: [
      {
        id: 'nextjs',
        label: 'Next.js',
        code: {
          language: 'js',
          title: 'app/api/render/route.js',
          source: `// GET /api/render?url=https://microlink.io
export async function GET (request) {
  const url = new URL(request.url).searchParams.get('url')

  const { data } = await fetch(
    \`https://api.microlink.io?url=\${encodeURIComponent(url)}&data.html.attr=html\`
  ).then(res => res.json())

  return new Response(data.html, {
    headers: { 'content-type': 'text/html; charset=utf-8' }
  })
}`
        }
      },
      {
        id: 'express',
        label: 'Express',
        code: {
          language: 'js',
          title: 'server.js',
          source: `import express from 'express'

const app = express()

// GET /render?url=https://microlink.io
app.get('/render', async (req, res) => {
  const { data } = await fetch(
    \`https://api.microlink.io?url=\${encodeURIComponent(req.query.url)}&data.html.attr=html\`
  ).then(res => res.json())

  res.type('html').send(data.html)
})`
        }
      },
      {
        id: 'archive',
        label: 'Archiver',
        code: {
          language: 'js',
          title: 'archive.js',
          source: `import { writeFile } from 'fs/promises'

// Save a fully rendered copy of a page
export async function archive (url, file) {
  const { data } = await fetch(
    \`https://api.microlink.io?url=\${encodeURIComponent(url)}&data.html.attr=html\`
  ).then(res => res.json())

  await writeFile(file, data.html)
  return file
}`
        }
      },
      {
        id: 'nodejs',
        label: 'Plain Node.js',
        code: {
          language: 'js',
          title: 'html.mjs',
          source: `// node html.mjs https://microlink.io
const { data } = await fetch(
  \`https://api.microlink.io?url=\${encodeURIComponent(process.argv[2])}&data.html.attr=html\`
).then(res => res.json())

console.log(data.html)`
        }
      }
    ]
  },
  comparison: {
    caption:
      'Rolling your own means running Puppeteer or Playwright, shipping a 300 MB Chromium binary, writing per-site wait logic, and fighting antibot walls. The API returns the rendered HTML of any page without any of the moving parts.',
    selfHosted: {
      heading: 'DIY rendering stack',
      points: [
        'Run and patch your own headless Chromium fleet',
        'Write per-site wait logic for JavaScript-rendered pages',
        'Fight antibot walls and CAPTCHAs with your own proxy pool',
        'Each browser eats hundreds of MB of RAM per worker',
        'You build the caching, retries and autoscaling',
        'Every Chromium upgrade breaks a selector somewhere'
      ]
    },
    microlink: [
      'One HTTP request, no rendering infrastructure to run',
      'Fully rendered HTML from managed Chromium, JS included',
      'Selector scoping to return only the subtree you need',
      'Antibot and CAPTCHA resolution handled for you',
      'Cached responses from a global edge network',
      'Autoscaled fleet with a 99.9% uptime SLA on paid plans'
    ]
  },
  features: {
    caption: (
      <>
        A REST API that feels native in Node.js: one call, JSON back, and at
        home in anything from a script to a serverless function. Read the{' '}
        <Link href='/docs/api/getting-started/overview'>API overview</Link> to
        go deeper.
      </>
    ),
    items: [
      {
        title: 'Real Browser Rendering',
        description:
          'Pages that need JavaScript run in managed Chromium, so client-rendered apps return complete markup instead of an empty shell.'
      },
      {
        title: 'Zero Dependencies',
        description:
          'Node.js 18+ ships global fetch, so the examples work with no npm install and no Chromium binary in your deploy.'
      },
      {
        title: 'Selector Scoping',
        description:
          'Return the full document or a single subtree with a selector: smaller payloads and less parsing downstream.'
      },
      {
        title: 'JSON or Raw HTML',
        description:
          'Read data.html from the JSON response, or ask for embed=html and get the document back as text/html, no JSON involved.'
      },
      {
        title: 'Readiness You Control',
        description:
          'waitUntil and waitForSelector let you block on network idle or on a specific element before the HTML is captured.'
      },
      {
        title: 'One Call, Many Formats',
        description:
          'Request HTML together with markdown, text, metadata, screenshots or PDFs and pay for a single render instead of several.'
      },
      {
        title: 'Framework Friendly',
        description:
          'Drop it into Next.js, Express, or an archive worker as a route or a few-line function.'
      },
      {
        title: 'Zero Infrastructure',
        description:
          'Managed Headless Chrome, autoscaled and load-balanced. No browser pool, no servers, no patching to maintain.'
      }
    ]
  },
  faq: {
    questions: [
      {
        question: 'Do I get the source HTML or the rendered DOM?',
        answer: (
          <>
            <div>
              Pages that need JavaScript run in a real Chromium instance, so
              data.html is the rendered DOM, JavaScript executed and lazy
              content loaded. Set prerender=true to force it. Control the
              capture point with waitUntil and waitForSelector.
            </div>
          </>
        )
      },
      {
        question: 'Do I need to install a package or a browser?',
        answer: (
          <>
            <div>
              No. The examples use the global fetch that ships with Node.js 18+,
              and rendering runs on Microlink: no Puppeteer, no Playwright, no
              Chromium in your deploy.
            </div>
          </>
        )
      },
      {
        question: 'How do I control when the HTML is captured?',
        answer: (
          <>
            <div>
              Use <code>waitUntil</code> to block on network idle or a fixed
              delay, and <code>waitForSelector</code> to hold the capture until
              a specific element exists, so the HTML comes back exactly when
              your page is ready, still in one request.
            </div>
          </>
        )
      },
      {
        question: 'Can I get only part of the page?',
        answer: (
          <>
            <div>
              Yes. Add a <code>selector</code> to the extraction rule and only
              that subtree comes back, ideal for articles, product cards or
              pricing tables, with smaller payloads and less parsing downstream.
            </div>
          </>
        )
      },
      freeKeyQuestion('extracting'),
      {
        question: 'How fresh is the HTML?',
        answer: (
          <>
            <div>
              Responses are cached at the edge with a sane default TTL, and you
              control freshness per request. See the{' '}
              <Link href='/docs/api/getting-started/overview'>
                API overview
              </Link>{' '}
              for cache parameters.
            </div>
          </>
        )
      }
    ]
  }
})
