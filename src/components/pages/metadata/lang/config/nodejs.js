import React from 'react'

import { Link } from 'components/elements/Link'
import { freeKeyQuestion } from 'components/patterns/LangLandingPage/free-key'

import { metadataLanding } from '../landing'

export default metadataLanding({
  lang: 'nodejs',
  meta: {
    title: 'Node.js Metadata API: Extract Metadata from Any URL',
    description:
      'Extract title, description, image and logo from any URL in Node.js with a single HTTP request. No HTML parsing, no headless browser. Open Graph, Twitter Cards and JSON-LD merged. Free to start.'
  },
  article: {
    description:
      'A developer guide to extracting website metadata programmatically in Node.js over the Microlink REST API: request, extract, framework integration, and link previews without parsing HTML or running a headless browser.',
    dependencies: 'Node.js 18+, global fetch only',
    keywords:
      'nodejs metadata api, website metadata api, url metadata nodejs, open graph parser nodejs, link preview api, url preview nodejs'
  },
  howTo: {
    description:
      'Extract title, description, image and logo from any URL in Node.js with one HTTP request to the Microlink API in three steps.',
    client: 'fetch',
    steps: [
      {
        name: 'Send the request',
        text: 'Make an HTTP GET to api.microlink.io with the url parameter.'
      },
      {
        name: 'Read the metadata',
        text: 'Decode the JSON response and read title, description, image and logo from data.'
      },
      {
        name: 'Use the metadata',
        text: 'Render a link preview, enrich a record, or store the fields.'
      }
    ]
  },
  subtitle:
    'The metadata API for Node.js apps and AI agents. Any URL, returned as title, description, image and logo with one HTTP request. No HTML parsing, no tag soup, no browser to maintain.',
  quickstart: {
    caption:
      'No package and no parser. The Microlink REST API turns any URL into normalized metadata with a single HTTP GET. Here it is with the global fetch that ships with Node.js 18+.',
    steps: [
      {
        title: 'Extract any URL',
        description:
          'A few lines with global fetch, no npm package to add. Point it at a page and read the metadata from the JSON response.',
        code: {
          language: 'js',
          title: 'extract.js',
          source: `const params = new URLSearchParams({ url: 'https://microlink.io' })

const { data } = await fetch(\`https://api.microlink.io?\${params}\`)
  .then(res => res.json())

console.log(data.title)       // 'Microlink | Web scraping API for AI agents'
console.log(data.description) // 'The web scraping API for AI agents. Any URL, rendered in a real browser, returned as HTML, markdown, screenshots or PDFs over MCP or code. Free API key.'
console.log(data.image.url)   // absolute URL
console.log(data.logo.url)    // absolute URL`
        }
      },
      {
        title: 'Pick the fields you need',
        description:
          'Title, description, publisher, author, date, lang, image and logo all come back in one call. Build exactly the object your product needs.',
        code: {
          language: 'js',
          title: 'fields.js',
          source: `const params = new URLSearchParams({ url: 'https://microlink.io' })

const { data } = await fetch(\`https://api.microlink.io?\${params}\`)
  .then(res => res.json())

const preview = {
  title: data.title,
  description: data.description,
  publisher: data.publisher,
  author: data.author,
  date: data.date,
  lang: data.lang,
  image: data.image?.url ?? null,
  logo: data.logo?.url ?? null
}`
        }
      },
      {
        title: 'Render JavaScript pages',
        description:
          'Tags injected by client-side JavaScript only exist after the page renders. Prerender with a real browser and wait for them, still one request.',
        code: {
          language: 'js',
          title: 'spa.js',
          source: `const params = new URLSearchParams({
  url: 'https://app.example.com',
  prerender: 'true',          // render JS in a real browser first
  waitForSelector: 'h1'       // wait until the content exists
})

const { data } = await fetch(\`https://api.microlink.io?\${params}\`)
  .then(res => res.json())

console.log(data.title)`
        }
      },
      {
        title: 'Build a link preview',
        description:
          'Image and logo come back as absolute URLs to the original files. Drop them straight into an img tag and you have a link preview.',
        code: {
          language: 'js',
          title: 'link-preview.js',
          source: `const params = new URLSearchParams({ url: 'https://microlink.io' })

const { data } = await fetch(\`https://api.microlink.io?\${params}\`)
  .then(res => res.json())

const html = \`
  <a href="\${data.url}" class="card">
    <img src="\${data.image?.url ?? data.logo?.url}" alt="" />
    <strong>\${data.title}</strong>
    <p>\${data.description}</p>
  </a>\``
        }
      }
    ]
  },
  framework: {
    caption:
      'A route handler, an Express endpoint, or a chat bot unfurl: the same request becomes your own metadata endpoint for link previews and enrichment.',
    examples: [
      {
        id: 'nextjs',
        label: 'Next.js',
        code: {
          language: 'js',
          title: 'app/api/preview/route.js',
          source: `// GET /api/preview?url=https://microlink.io
export async function GET (request) {
  const url = new URL(request.url).searchParams.get('url')

  const { data } = await fetch(
    \`https://api.microlink.io?url=\${encodeURIComponent(url)}\`
  ).then(res => res.json())

  return Response.json({
    title: data.title,
    description: data.description,
    image: data.image?.url ?? null,
    logo: data.logo?.url ?? null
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

// GET /preview?url=https://microlink.io
app.get('/preview', async (req, res) => {
  const { data } = await fetch(
    \`https://api.microlink.io?url=\${encodeURIComponent(req.query.url)}\`
  ).then(res => res.json())

  res.json({
    title: data.title,
    description: data.description,
    image: data.image?.url ?? null
  })
})`
        }
      },
      {
        id: 'discord-bot',
        label: 'Discord Bot',
        code: {
          language: 'js',
          title: 'unfurl.js',
          source: `import { EmbedBuilder } from 'discord.js'

// Unfurl a URL into a rich embed
export async function unfurl (url) {
  const { data } = await fetch(
    \`https://api.microlink.io?url=\${encodeURIComponent(url)}\`
  ).then(res => res.json())

  return new EmbedBuilder()
    .setTitle(data.title)
    .setDescription(data.description)
    .setURL(data.url)
    .setImage(data.image?.url ?? null)
    .setFooter({ text: data.publisher ?? data.url })
}`
        }
      },
      {
        id: 'nodejs',
        label: 'Plain Node.js',
        code: {
          language: 'js',
          title: 'metadata.js',
          source: `// node metadata.js https://microlink.io
const { data } = await fetch(
  \`https://api.microlink.io?url=\${encodeURIComponent(process.argv[2])}\`
).then(res => res.json())

console.log(JSON.stringify(data, null, 2))`
        }
      }
    ]
  },
  comparison: {
    caption:
      'Rolling your own means fetching HTML, parsing Open Graph and Twitter Cards, merging JSON-LD and oEmbed, and adding a headless browser for JavaScript-injected tags. The API gives you normalized metadata from any page without any of the moving parts.',
    selfHosted: {
      heading: 'DIY tag parsing',
      points: [
        'Fetch the HTML and parse og, twitter and meta tags yourself',
        'Merge JSON-LD, oEmbed and microdata by hand: every site differs',
        'Resolve relative image and logo URLs against redirects yourself',
        'JavaScript-injected tags need a headless browser: a 300 MB binary',
        'Each browser eats hundreds of MB of RAM per worker',
        'You build the caching, retries and autoscaling'
      ]
    },
    microlink: [
      'One HTTP request: global fetch, no npm package to add',
      'Open Graph, Twitter Cards, JSON-LD and oEmbed merged for you',
      'Image and logo as absolute URLs, relative paths resolved',
      'JavaScript-injected tags captured with prerender=true',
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
        title: 'No HTML Parsing',
        description:
          'No tag soup, no regex, no DOM library to install. One HTTP GET returns a normalized JSON object.'
      },
      {
        title: 'Zero Dependencies',
        description:
          'Node.js 18+ ships global fetch, so the examples work with no npm install and nothing to vendor.'
      },
      {
        title: 'Every Source Merged',
        description:
          'Open Graph, Twitter Cards, JSON-LD, oEmbed, microdata and plain HTML tags are merged into a single normalized response.'
      },
      {
        title: 'Absolute Asset URLs',
        description:
          'Image and logo come back as absolute URLs to the original files, with relative paths already resolved.'
      },
      {
        title: 'JavaScript Rendering',
        description:
          'Tags injected by client-side JavaScript are captured too, with prerender=true and waitForSelector.'
      },
      {
        title: 'Link Preview Ready',
        description:
          'Title, description, image, logo and publisher are exactly the fields a link preview card needs. One call, one card.'
      },
      {
        title: 'Framework Friendly',
        description:
          'Drop it into Next.js, Express, or a chat bot as a route or a few-line function.'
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
        question: 'Which metadata sources are covered?',
        answer: (
          <>
            <div>
              Open Graph, Twitter Cards, JSON-LD, oEmbed, microdata, RDFa and
              plain HTML tags, all merged and normalized into a single JSON
              response, so you never parse tag soup yourself.
            </div>
          </>
        )
      },
      {
        question: 'Do I need to install a package?',
        answer: (
          <>
            <div>
              No. The examples use the global fetch that ships with Node.js 18+.
              If you prefer the official SDK, the microlink SDK wraps the same
              API with typed conveniences.
            </div>
          </>
        )
      },
      {
        question: 'What about tags rendered by JavaScript?',
        answer: (
          <>
            <div>
              Pass <code>prerender=true</code> and the page is rendered in a
              real browser before extraction, so tags injected by React, Vue or
              any client-side framework are captured too. Combine it with{' '}
              <code>waitForSelector</code> to wait for specific content.
            </div>
          </>
        )
      },
      {
        question: 'Are image and logo URLs ready to use?',
        answer: (
          <>
            <div>
              Yes. They come back as absolute URLs with relative paths already
              resolved, so you can put them straight in an <code>img</code> tag
              or store them as-is. They point to the original files, wherever
              the page hosts them.
            </div>
          </>
        )
      },
      freeKeyQuestion('extracting'),
      {
        question: 'How fresh is the metadata?',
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
