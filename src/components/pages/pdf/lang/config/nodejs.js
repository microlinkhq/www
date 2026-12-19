import React from 'react'
import { CDN_EDGES } from 'helpers/cdn-edges'
import { Link } from 'components/elements/Link'
import { ACCENT } from 'components/pages/pdf/shared'
import { FREE_PLAN_REQUESTS_PER_DAY } from 'helpers/free-tier'

const Accent = ({ children }) => (
  <span style={{ color: ACCENT }}>{children}</span>
)

const PAGE_URL = 'https://microlink.io/pdf/nodejs'
const OG_IMAGE = 'https://cdn.microlink.io/banner/pdf.jpeg'

const nodejs = {
  lang: 'nodejs',
  label: 'Node.js',

  meta: {
    title: 'Node.js HTML to PDF API with microlink.io',
    description:
      'Convert any public URL to a pixel-perfect PDF in Node.js with microlink.io: three lines, no Puppeteer, no Chromium. Works on serverless and edge.',
    image: OG_IMAGE,
    structured: [
      {
        '@context': 'https://schema.org',
        '@type': 'TechArticle',
        '@id': `${PAGE_URL}#article`,
        headline: 'HTML to PDF API for Node.js',
        name: 'HTML to PDF API for Node.js',
        description:
          'A developer guide to converting web pages to PDF programmatically in Node.js using the microlink.io SDK: install, convert, framework integration, and serverless deployment without managing Headless Chrome.',
        url: PAGE_URL,
        image: OG_IMAGE,
        inLanguage: 'en',
        proficiencyLevel: 'Beginner',
        dependencies: 'Node.js 24+, microlink.io',
        keywords:
          'nodejs html to pdf api, url to pdf node.js, convert webpage to pdf node, puppeteer pdf alternative, generate pdf from html node.js, microlink.io',
        author: {
          '@type': 'Organization',
          name: 'Microlink',
          url: 'https://microlink.io'
        },
        publisher: {
          '@type': 'Organization',
          name: 'Microlink',
          url: 'https://microlink.io',
          logo: {
            '@type': 'ImageObject',
            url: 'https://cdn.microlink.io/logo/logo.png'
          }
        },
        isPartOf: {
          '@type': 'WebSite',
          '@id': 'https://microlink.io',
          url: 'https://microlink.io',
          name: 'Microlink'
        },
        about: {
          '@type': 'SoftwareApplication',
          name: 'Microlink PDF API',
          url: 'https://microlink.io/pdf',
          applicationCategory: ['DeveloperApplication', 'WebAPI']
        },
        mainEntityOfPage: PAGE_URL
      },
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        '@id': `${PAGE_URL}#breadcrumb`,
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Microlink',
            item: 'https://microlink.io'
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: 'PDF API',
            item: 'https://microlink.io/pdf'
          },
          {
            '@type': 'ListItem',
            position: 3,
            name: 'Node.js',
            item: PAGE_URL
          }
        ]
      },
      {
        '@context': 'https://schema.org',
        '@type': 'HowTo',
        '@id': `${PAGE_URL}#howto`,
        name: 'How to convert a URL to PDF in Node.js',
        description:
          'Convert any public URL into a PDF document in Node.js with the microlink.io SDK in three steps.',
        tool: [
          { '@type': 'HowToTool', name: 'Node.js' },
          { '@type': 'HowToTool', name: 'microlink.io' }
        ],
        step: [
          {
            '@type': 'HowToStep',
            position: 1,
            name: 'Install the SDK',
            text: 'Run npm install microlink.io in your Node.js project.',
            url: `${PAGE_URL}#quickstart`
          },
          {
            '@type': 'HowToStep',
            position: 2,
            name: 'Convert the URL',
            text: 'Call microlink.pdf(url) with the URL you want to convert.'
          },
          {
            '@type': 'HowToStep',
            position: 3,
            name: 'Use the PDF URL',
            text: 'Read the hosted document from the returned url and serve it to your users.'
          }
        ]
      }
    ]
  },

  breadcrumb: [{ label: 'PDF API', href: '/pdf' }, { label: 'Node.js' }],

  hero: {
    title: (
      <>
        <Accent>Node.js</Accent> HTML to PDF API
      </>
    ),
    subtitle:
      'The PDF API for Node.js apps and AI agents. Any public URL, returned as a PDF with one HTTP request. No Puppeteer, no Chromium, no servers to maintain.',
    primaryCta: { label: 'Get your free API key', cta: 'pdf-nodejs:primary' },
    secondaryCta: {
      label: 'Read the docs',
      href: '/docs/guides/pdf'
    }
  },

  quickstart: {
    title: (
      <>
        Convert a URL to <Accent>PDF</Accent> in Node.js
      </>
    ),
    caption:
      'microlink.io is the official SDK: a tiny Promise-based client where every product is a method. Point it at a URL and you get back a hosted PDF URL, ready to embed, download, or store.',
    steps: [
      {
        title: 'Install the SDK',
        description:
          'A single dependency with zero native binaries, on Node.js 24 or newer.',
        code: { language: 'bash', source: 'npm install microlink.io' }
      },
      {
        title: 'Convert any public URL',
        description:
          'Create the client once and call the pdf method. It resolves to the document itself (url, type and size) with no envelope to unwrap. Both CommonJS (require) and ESM (import) are supported.',
        code: {
          language: 'js',
          title: 'convert.js',
          source: `import createClient from 'microlink.io'
// CommonJS: const createClient = require('microlink.io')

const microlink = createClient()

const pdf = await microlink.pdf('https://example.com')

console.log(pdf.url)`
        }
      },
      {
        title: 'Customize the document',
        description:
          'Paper format, margins, orientation, scale, and print CSS. Every document option is just a field.',
        code: {
          language: 'js',
          title: 'options.js',
          source: `const pdf = await microlink.pdf('https://example.com', {
  format: 'A4',         // A0-A6 | Letter | Legal | Tabloid
  margin: '0.35cm',     // cm, mm, in or px
  landscape: false,     // portrait (default) | landscape
  scale: 1,             // zoom the rendering, 0.1 to 2
  mediaType: 'print',   // print CSS stylesheets | screen (default)
  waitForTimeout: 1000  // wait before generating
})`
        }
      },
      {
        title: 'Save it to disk',
        description:
          'The response is a hosted PDF URL on a global CDN. Use the built-in fetch to download it, or just hand the URL to the browser.',
        code: {
          language: 'js',
          title: 'save.js',
          source: `import { writeFile } from 'node:fs/promises'
import createClient from 'microlink.io'

const microlink = createClient()

const { url } = await microlink.pdf('https://example.com')

const response = await fetch(url)
const buffer = Buffer.from(await response.arrayBuffer())
await writeFile('document.pdf', buffer)`
        }
      }
    ]
  },

  framework: {
    title: (
      <>
        Drop it into your <Accent>framework</Accent>
      </>
    ),
    caption:
      'A route handler, a controller, or a plain HTTP server: the same ' +
      'three-line call becomes your own PDF endpoint, perfect for invoices, ' +
      'reports, and receipts on any runtime.',
    examples: [
      {
        id: 'express',
        label: 'Express',
        code: {
          language: 'js',
          title: 'server.js',
          source: `import express from 'express'
import createClient from 'microlink.io'

const app = express()
const microlink = createClient()

// GET /pdf?url=https://example.com
app.get('/pdf', async (req, res) => {
  const pdf = await microlink.pdf(req.query.url)

  // redirect to the hosted document, or res.json(pdf)
  res.redirect(pdf.url)
})

app.listen(3000)`
        }
      },
      {
        id: 'nextjs',
        label: 'Next.js',
        code: {
          language: 'js',
          title: 'app/api/pdf/route.js',
          source: `import createClient from 'microlink.io'

const microlink = createClient()

// GET /api/pdf?url=https://example.com
export async function GET (request) {
  const { searchParams } = new URL(request.url)
  const url = searchParams.get('url')

  const pdf = await microlink.pdf(url)

  // redirect to the hosted document, or return pdf.url as JSON
  return Response.redirect(pdf.url)
}`
        }
      },
      {
        id: 'fastify',
        label: 'Fastify',
        code: {
          language: 'js',
          title: 'server.js',
          source: `import Fastify from 'fastify'
import createClient from 'microlink.io'

const fastify = Fastify()
const microlink = createClient()

// GET /pdf?url=https://example.com
fastify.get('/pdf', async (request, reply) => {
  const pdf = await microlink.pdf(request.query.url)

  return reply.redirect(pdf.url)
})

await fastify.listen({ port: 3000 })`
        }
      },
      {
        id: 'nestjs',
        label: 'NestJS',
        code: {
          language: 'js',
          title: 'pdf.controller.ts',
          source: `import { Controller, Get, Query, Redirect } from '@nestjs/common'
import createClient from 'microlink.io'

const microlink = createClient()

@Controller('pdf')
export class PdfController {
  // GET /pdf?url=https://example.com
  @Get()
  @Redirect()
  async convert (@Query('url') url: string) {
    const pdf = await microlink.pdf(url)
    return { url: pdf.url }
  }
}`
        }
      },
      {
        id: 'node',
        label: 'Node.js',
        code: {
          language: 'js',
          title: 'server.js',
          source: `const http = require('node:http')
const createClient = require('microlink.io')

const microlink = createClient()

// GET /pdf?url=https://example.com
http
  .createServer(async (req, res) => {
    const { searchParams } = new URL(req.url, 'http://localhost')

    const pdf = await microlink.pdf(searchParams.get('url'))

    res.writeHead(302, { Location: pdf.url }).end()
  })
  .listen(3000)`
        }
      }
    ]
  },

  comparison: {
    title: (
      <>
        Skip the <Accent>Puppeteer</Accent> maintenance
      </>
    ),
    caption:
      'Running page.pdf() yourself means shipping a 300 MB browser, tuning memory, and fighting cold starts. The API gives you the same rendering engine without any of the infrastructure.',
    columns: [
      {
        tone: 'negative',
        heading: 'Self-hosted Puppeteer',
        points: [
          'Bundle & maintain Chromium (~300 MB) plus system libraries and fonts',
          'Exceeds the AWS Lambda 50 MB limit and needs chrome-aws-lambda hacks',
          'Each browser eats hundreds of MB of RAM; OOM crashes under load',
          'Launching Chromium adds seconds of cold-start latency per document',
          'You build the browser pool, queueing, retries and autoscaling',
          'Write your own cookie-banner & ad dismissal scripts'
        ]
      },
      {
        tone: 'positive',
        heading: 'Microlink for Node.js',
        points: [
          'npm install microlink.io: pure JavaScript, zero binaries',
          'Runs anywhere: serverless, edge, containers, your laptop',
          'Autoscaled managed browser fleet with a 99.9% uptime SLA on paid plans',
          `Sub-second cached responses from ${CDN_EDGES} edge locations`,
          'A0-A6, Letter, Legal & Tabloid (typed options with autocomplete)',
          'Print or screen CSS, custom styles & DOM interaction included'
        ]
      }
    ]
  },

  features: {
    title: (
      <>
        Built for the way you write <Accent>Node</Accent>.
      </>
    ),
    caption: (
      <>
        A REST API designed to feel native in JavaScript: typed, Promise-based,
        and at home in any runtime, from a long-running server to a Cloudflare
        Worker. Read the <Link href='/docs/guides/pdf'>PDF guide</Link> to go
        deeper.
      </>
    ),
    items: [
      {
        title: 'TypeScript Ready',
        description:
          'Ships type definitions out of the box, so every PDF option autocompletes and type-checks in your editor.'
      },
      {
        title: 'ESM & CommonJS',
        description:
          'Use `import createClient from "microlink.io"` or `require("microlink.io")`. It works in any Node project without config.'
      },
      {
        title: 'Serverless & Edge Friendly',
        description:
          'No Chromium binary to bundle. Deploy to Vercel, AWS Lambda, or any container. The same client also runs in browsers and Deno.'
      },
      {
        title: 'Promise-Based API',
        description:
          'A single async call returns the hosted document URL. No callbacks, no streams to manage, no browser lifecycle to babysit.'
      },
      {
        title: 'Zero Infrastructure',
        description:
          'No browser pool to babysit inside your process. The managed Chrome fleet runs outside your event loop, so your app stays a thin HTTP client.'
      },
      {
        title: 'Custom Paper & Layout',
        description:
          'Pass a `pdf` object with format, margin, landscape, scale, and pageRanges. Every field autocompletes from the bundled type definitions.'
      },
      {
        title: 'Screen & Print Media',
        description:
          'Add `mediaType: "print"` to the same options object to render print stylesheets instead of the on-screen layout.'
      },
      {
        title: 'Global Edge Caching',
        description: `Repeat conversions are served sub-second from ${CDN_EDGES} edge locations, with configurable TTL to keep documents fresh.`
      },
      {
        title: 'Generous Free Tier',
        description: `Sign up for a free API key: ${FREE_PLAN_REQUESTS_PER_DAY}\u00a0requests per day with proxy, headers and ttl, no credit card.`
      }
    ]
  },

  tool: {
    title: (
      <>
        Try it live in the <Accent>playground</Accent>
      </>
    ),
    caption:
      'Paste a URL and see the exact API request before you write a line of Node.',
    cta: {
      label: 'Open the PDF tool',
      href: '/tools/website-to-pdf'
    }
  },

  faq: {
    title: 'Node.js PDF FAQ',
    caption: (
      <>
        What Node developers ask before integrating. For formats, limits, and
        SLA, see the <Link href='/pdf'>PDF API overview</Link>.
      </>
    ),
    questions: [
      {
        question: 'Do I need Puppeteer or Chromium installed?',
        answer: (
          <>
            <div>
              No. <code>microlink.io</code> is a thin HTTP client with zero
              native dependencies. There is no Chromium binary to download and
              nothing to compile. The Headless Chrome fleet runs on Microlink's
              side.
            </div>
            <div>
              That is what makes it deploy cleanly to serverless and edge
              environments where bundling{' '}
              <Link href='https://pptr.dev/'>Puppeteer</Link> is painful.
            </div>
          </>
        )
      },
      {
        question: 'How do I save or stream the PDF in Node.js?',
        answer: (
          <>
            <div>
              The call resolves to the document itself, so <code>pdf.url</code>{' '}
              is a hosted file on the CDN. Fetch it and write the buffer to
              disk, pipe it into an upload, or redirect the browser straight to
              it. The bytes never have to pass through your server.
            </div>
            <div>
              If you would rather get the file back inline instead of a URL, the{' '}
              <Link href='/docs/guides/pdf/embedding'>
                delivery & embedding guide
              </Link>{' '}
              covers the <code>embed</code> parameter.
            </div>
          </>
        )
      },
      {
        question: 'Does it work with TypeScript?',
        answer: (
          <>
            <div>
              Yes. The package ships its own type definitions, so the{' '}
              <code>createClient()</code> client and every PDF option are typed
              and autocomplete in your editor. No <code>@types</code> package
              required.
            </div>
          </>
        )
      },
      {
        question: 'Does it run on Next.js, serverless, or the edge?',
        answer: (
          <>
            <div>
              Yes. Because there is no browser binary to bundle, it works inside
              Next.js Route Handlers, AWS Lambda, and Vercel functions out of
              the box, on Node.js 24 or newer. The same client also runs in
              browsers and Deno.
            </div>
            <div>
              See the{' '}
              <Link href='/docs/sdk/getting-started/overview'>
                SDK overview
              </Link>{' '}
              for runtime details.
            </div>
          </>
        )
      },
      {
        question: 'How do I use my API key?',
        answer: (
          <>
            <div>
              Pass <code>apiKey</code> to <code>createClient()</code>. The SDK
              sends it as the <code>x-api-key</code> header and switches the
              request to <code>pro.microlink.io</code> for you, so there is no
              endpoint to change by hand.
            </div>
            <div>
              Free usage needs no key at all. See{' '}
              <Link href='/pricing'>pricing</Link> for the tiers, or the{' '}
              <Link href='/docs/api/basics/authentication'>
                authentication docs
              </Link>{' '}
              for the details.
            </div>
          </>
        )
      },
      {
        question: 'Can I convert several URLs in parallel?',
        answer: (
          <>
            <div>
              Yes. Each call is an independent HTTP request, so{' '}
              <code>Promise.all</code> over a list of URLs works as you would
              expect. There is no browser instance in your process to contend
              over.
            </div>
            <div>
              Throughput is bounded by your plan rather than your hardware;
              check the{' '}
              <Link href='/docs/api/basics/rate-limit'>rate limit</Link> docs
              before fanning out widely.
            </div>
          </>
        )
      }
    ]
  },

  cta: {
    title: (
      <>
        Start <Accent>converting</Accent> in Node.js
      </>
    ),
    caption: `Sign up for a free API key: ${FREE_PLAN_REQUESTS_PER_DAY}\u00a0requests per day with proxy, headers and ttl, no credit card. Install the SDK and ship your first PDF in minutes.`,
    primary: {
      label: 'Get your free API key',
      cta: 'pdf-nodejs:footer-cta'
    },
    secondary: {
      label: 'Read the Node.js docs',
      href: '/docs/sdk/getting-started/overview'
    },
    badges: [
      'Free API key',
      `${FREE_PLAN_REQUESTS_PER_DAY} requests/day`,
      'No credit card'
    ]
  }
}

export default nodejs
