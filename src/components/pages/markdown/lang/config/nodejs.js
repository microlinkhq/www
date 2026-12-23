import React from 'react'

import { Link } from 'components/elements/Link'

import { markdownLanding } from '../landing'

export default markdownLanding({
  lang: 'nodejs',
  replaces: {
    browser: 'Puppeteer',
    search: 'No Puppeteer, no Turndown pipeline to maintain.',
    hero: 'No Puppeteer, no readability pipeline, no browser to maintain.'
  },
  client: 'fetch',
  dependencies: 'Node.js 18+, global fetch only',
  keywords:
    'nodejs url to markdown, url to markdown api, html to markdown nodejs, turndown alternative, llm ingestion nodejs, rag pipeline web data',
  quickstart: {
    builtWith: 'the global fetch that ships with Node.js 18+',
    firstCall: 'A few lines with global fetch: no npm package to add.',
    convert: {
      language: 'js',
      title: 'convert.mjs',
      source: `const params = new URLSearchParams({
  url: 'https://example.com',
  'markdown': 'true',
  meta: 'false' // skip metadata extraction for a faster response
})

const res = await fetch(\`https://api.microlink.io?\${params}\`)
  .then(res => res.json())

console.log(res.data.markdown)`
    },
    scope: {
      language: 'js',
      title: 'scoped.mjs',
      source: `const params = new URLSearchParams({
  url: 'https://example.com/blog/post',
  'markdown': 'true',
  'markdown.selector': 'article', // keep just the article body
  meta: 'false'
})

const res = await fetch(\`https://api.microlink.io?\${params}\`)
  .then(res => res.json())

console.log(res.data.markdown)`
    },
    render: {
      language: 'js',
      title: 'spa.mjs',
      source: `const params = new URLSearchParams({
  url: 'https://app.example.com/docs',
  'markdown': 'true',
  'markdown.selector': 'main',
  prerender: 'true',               // render JS in a real browser first
  waitForSelector: 'main h1',      // wait until the content exists
  meta: 'false'
})

const res = await fetch(\`https://api.microlink.io?\${params}\`)
  .then(res => res.json())

console.log(res.data.markdown)`
    },
    embed: {
      language: 'js',
      title: 'embed.mjs',
      source: `import { writeFile } from 'node:fs/promises'

const params = new URLSearchParams({
  url: 'https://example.com',
  'markdown': 'true',
  meta: 'false',
  embed: 'markdown' // respond with text/markdown instead of JSON
})

const markdown = await fetch(\`https://api.microlink.io?\${params}\`)
  .then(res => res.text())

await writeFile('page.md', markdown)`
    }
  },
  embed: {
    readyTo: 'pipe into a file or a prompt',
    send: 'Pipe',
    handyFor: 'piping into files, queues, or prompts'
  },
  framework: {
    uses: 'A route handler, an Express endpoint, or a LangChain loader',
    examples: [
      {
        id: 'nextjs',
        label: 'Next.js',
        code: {
          language: 'js',
          title: 'app/api/markdown/route.js',
          source: `// GET /api/markdown?url=https://example.com
export async function GET (request) {
  const url = new URL(request.url).searchParams.get('url')

  const params = new URLSearchParams({
    url,
    'markdown': 'true',
    meta: 'false',
    embed: 'markdown'
  })

  const res = await fetch(\`https://api.microlink.io?\${params}\`)

  return new Response(res.body, {
    headers: { 'content-type': 'text/markdown; charset=utf-8' }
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

// GET /markdown?url=https://example.com
app.get('/markdown', async (req, res) => {
  const params = new URLSearchParams({
    url: req.query.url,
    'markdown': 'true',
    meta: 'false'
  })

  const { data } = await fetch(\`https://api.microlink.io?\${params}\`)
    .then(res => res.json())

  res.type('text/markdown').send(data.markdown)
})`
        }
      },
      {
        id: 'langchain',
        label: 'LangChain',
        code: {
          language: 'js',
          title: 'loader.js',
          source: `import { Document } from '@langchain/core/documents'

// A web loader backed by the Microlink API
export async function loadPage (url) {
  const params = new URLSearchParams({
    url,
    'markdown': 'true',
    'markdown.selector': 'article',
    meta: 'false'
  })

  const { data } = await fetch(\`https://api.microlink.io?\${params}\`)
    .then(res => res.json())

  return [
    new Document({
      pageContent: data.markdown,
      metadata: { source: url }
    })
  ]
}`
        }
      },
      {
        id: 'nodejs',
        label: 'Plain Node.js',
        code: {
          language: 'js',
          title: 'markdown.mjs',
          source: `// node markdown.mjs https://example.com
const params = new URLSearchParams({
  url: process.argv[2],
  'markdown': 'true',
  meta: 'false'
})

const { data } = await fetch(\`https://api.microlink.io?\${params}\`)
  .then(res => res.json())

process.stdout.write(data.markdown)`
        }
      }
    ]
  },
  comparison: {
    diy: 'Rolling your own means fetching HTML, running a readability extractor, converting with Turndown, and adding Playwright when a page needs JavaScript.',
    pipeline: 'Fetch HTML, then chain readability + Turndown yourself',
    browser: 'JavaScript-rendered pages need Playwright, a 300 MB browser',
    memory: 'Each browser eats hundreds of MB of RAM per worker',
    request: 'One HTTP request: global fetch, no npm package to add',
    runsOn: 'Runs anywhere: Vercel, AWS Lambda, containers, your laptop'
  },
  features: {
    summary:
      'one fetch, JSON back, and at home in anything from a script to a serverless function',
    noBrowser: 'No Puppeteer or Playwright to install or keep patched.',
    dependencies: {
      title: 'Zero Dependencies',
      description:
        'Node.js 18+ ships global fetch, so the examples work with no npm install and nothing to vendor.'
    },
    frameworks:
      'Drop it into Next.js, Express, or a LangChain loader as a route or a few-line function.'
  },
  faq: {
    browser: 'Do I need Puppeteer or Playwright?',
    install: {
      question: 'Do I need to install a package?',
      answer: (
        <>
          <div>
            No. The examples use the global <code>fetch</code> that ships with
            Node.js 18+. If you prefer the official SDK,{' '}
            <Link href='/docs/sdk/getting-started/overview'>microlink SDK</Link>{' '}
            wraps the same API with conveniences like{' '}
            <code>microlink.markdown(url)</code>.
          </div>
        </>
      )
    },
    hosting: {
      question: 'Does it work on serverless platforms?',
      answer: (
        <>
          <div>
            Yes. Because there is no browser binary to ship, it works on Vercel,
            AWS Lambda, Cloudflare Workers, and containers alike: a plain HTTPS
            call with no cold-start penalty.
          </div>
        </>
      )
    }
  }
})
