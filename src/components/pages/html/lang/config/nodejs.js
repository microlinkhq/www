import React from 'react'

import { htmlLanding } from '../landing'

export default htmlLanding({
  lang: 'nodejs',
  client: 'fetch',
  dependencies: 'Node.js 18+, global fetch only',
  keywords:
    'nodejs html api, html api, get html from url nodejs, render html api, scrape html nodejs, website to html nodejs',
  quickstart: {
    builtWith: 'the global fetch that ships with Node.js 18+',
    firstCall:
      'A few lines with global fetch: no npm package, no Chromium download.',
    extract: {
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
    },
    scope: {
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
    },
    render: {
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
    },
    embed: {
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
  },
  framework: {
    uses: 'A route handler, an Express endpoint, or a page archiver',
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
    diy: 'Rolling your own means running Puppeteer or Playwright, shipping a 300 MB Chromium binary, writing per-site wait logic, and fighting antibot walls.'
  },
  features: {
    summary:
      'one call, JSON back, and at home in anything from a script to a serverless function',
    dependencies: {
      title: 'Zero Dependencies',
      description:
        'Node.js 18+ ships global fetch, so the examples work with no npm install and no Chromium binary in your deploy.'
    },
    frameworks:
      'Drop it into Next.js, Express, or an archive worker as a route or a few-line function.'
  },
  faq: {
    install: {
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
    }
  }
})
