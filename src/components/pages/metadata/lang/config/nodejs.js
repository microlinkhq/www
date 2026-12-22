import React from 'react'

import { metadataLanding } from '../landing'

export default metadataLanding({
  lang: 'nodejs',
  client: 'fetch',
  dependencies: 'Node.js 18+, global fetch only',
  keywords:
    'nodejs metadata api, website metadata api, url metadata nodejs, open graph parser nodejs, link preview api, url preview nodejs',
  quickstart: {
    builtWith: 'the global fetch that ships with Node.js 18+',
    firstCall: 'A few lines with global fetch, no npm package to add.',
    extract: {
      language: 'js',
      title: 'extract.js',
      source: `const params = new URLSearchParams({ url: 'https://microlink.io' })

const { data } = await fetch(\`https://api.microlink.io?\${params}\`)
  .then(res => res.json())

console.log(data.title)       // 'Microlink | Web scraping API for AI agents'
console.log(data.description) // 'The web scraping API for AI agents. Any URL, rendered in a real browser, returned as HTML, markdown, screenshots or PDFs over MCP or code. Free API key.'
console.log(data.image.url)   // absolute URL
console.log(data.logo.url)    // absolute URL`
    },
    fields: {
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
    },
    render: {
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
    },
    linkPreview: {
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
  },
  framework: {
    uses: 'A route handler, an Express endpoint, or a chat bot unfurl',
    purpose: 'link previews and enrichment',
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
    diy: 'Rolling your own means fetching HTML, parsing Open Graph and Twitter Cards, merging JSON-LD and oEmbed, and adding a headless browser for JavaScript-injected tags.',
    request: 'One HTTP request: global fetch, no npm package to add'
  },
  features: {
    summary:
      'one call, JSON back, and at home in anything from a script to a serverless function',
    dependencies: {
      title: 'Zero Dependencies',
      description:
        'Node.js 18+ ships global fetch, so the examples work with no npm install and nothing to vendor.'
    },
    frameworks:
      'Drop it into Next.js, Express, or a chat bot as a route or a few-line function.'
  },
  faq: {
    install: {
      question: 'Do I need to install a package?',
      answer: (
        <>
          <div>
            No. The examples use the global fetch that ships with Node.js 18+.
            If you prefer the official SDK, the microlink SDK wraps the same API
            with typed conveniences.
          </div>
        </>
      )
    }
  }
})
