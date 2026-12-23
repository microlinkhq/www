import React from 'react'

import { markdownLanding } from '../landing'

export default markdownLanding({
  lang: 'python',
  replaces: {
    browser: 'Playwright',
    search: 'No Playwright, no readability pipeline to maintain.',
    hero: 'No Playwright, no readability pipeline, no browser to maintain.'
  },
  client: 'urllib',
  dependencies: 'Python 3.8+, standard library only',
  keywords:
    'python url to markdown, url to markdown api, html to markdown python, markdownify alternative, llm ingestion python, rag pipeline web data',
  quickstart: {
    builtWith: 'urllib and json from the Python standard library',
    firstCall: 'A few lines with the standard library: no pip install to run.',
    convert: {
      language: 'python',
      title: 'convert.py',
      source: `import json
import urllib.parse
import urllib.request

params = urllib.parse.urlencode({
    'url': 'https://example.com',
    'markdown': 'true',
    'meta': 'false',  # skip metadata extraction for a faster response
})

with urllib.request.urlopen(f'https://api.microlink.io?{params}') as res:
    data = json.load(res)['data']

print(data['markdown'])`
    },
    scope: {
      language: 'python',
      title: 'scoped.py',
      source: `import json
import urllib.parse
import urllib.request

params = urllib.parse.urlencode({
    'url': 'https://example.com/blog/post',
    'markdown': 'true',
    'markdown.selector': 'article',  # keep just the article body
    'meta': 'false',
})

with urllib.request.urlopen(f'https://api.microlink.io?{params}') as res:
    data = json.load(res)['data']

print(data['markdown'])`
    },
    render: {
      language: 'python',
      title: 'spa.py',
      source: `import json
import urllib.parse
import urllib.request

params = urllib.parse.urlencode({
    'url': 'https://app.example.com/docs',
    'markdown': 'true',
    'markdown.selector': 'main',
    'prerender': 'true',          # render JS in a real browser first
    'waitForSelector': 'main h1',  # wait until the content exists
    'meta': 'false',
})

with urllib.request.urlopen(f'https://api.microlink.io?{params}') as res:
    data = json.load(res)['data']

print(data['markdown'])`
    },
    embed: {
      language: 'python',
      title: 'embed.py',
      source: `import urllib.parse
import urllib.request

params = urllib.parse.urlencode({
    'url': 'https://example.com',
    'markdown': 'true',
    'meta': 'false',
    'embed': 'markdown',  # respond with text/markdown instead of JSON
})

with urllib.request.urlopen(f'https://api.microlink.io?{params}') as res:
    markdown = res.read().decode('utf-8')

with open('page.md', 'w') as f:
    f.write(markdown)`
    }
  },
  embed: {
    readyTo: 'write into a file or a prompt',
    send: 'Write',
    handyFor: 'writing files or streaming into prompts'
  },
  framework: {
    uses: 'A FastAPI route, a Flask endpoint, or a LlamaIndex reader',
    examples: [
      {
        id: 'fastapi',
        label: 'FastAPI',
        code: {
          language: 'python',
          title: 'main.py',
          source: `import httpx
from fastapi import FastAPI, Response

app = FastAPI()

# GET /markdown?url=https://example.com
@app.get('/markdown')
async def markdown(url: str):
    async with httpx.AsyncClient() as client:
        res = await client.get(
            'https://api.microlink.io',
            params={
                'url': url,
                'markdown': 'true',
                'meta': 'false',
                'embed': 'markdown',
            },
        )

    return Response(res.text, media_type='text/markdown')`
        }
      },
      {
        id: 'flask',
        label: 'Flask',
        code: {
          language: 'python',
          title: 'app.py',
          source: `import json
import urllib.parse
import urllib.request

from flask import Flask, request, Response

app = Flask(__name__)

# GET /markdown?url=https://example.com
@app.get('/markdown')
def markdown():
    params = urllib.parse.urlencode({
        'url': request.args['url'],
        'markdown': 'true',
        'meta': 'false',
    })

    with urllib.request.urlopen(f'https://api.microlink.io?{params}') as res:
        data = json.load(res)['data']

    return Response(data['markdown'], mimetype='text/markdown')`
        }
      },
      {
        id: 'llamaindex',
        label: 'LlamaIndex',
        code: {
          language: 'python',
          title: 'reader.py',
          source: `import json
import urllib.parse
import urllib.request

from llama_index.core import Document

# A web reader backed by the Microlink API
def load_page(url: str) -> list[Document]:
    params = urllib.parse.urlencode({
        'url': url,
        'markdown': 'true',
        'markdown.selector': 'article',
        'meta': 'false',
    })

    with urllib.request.urlopen(f'https://api.microlink.io?{params}') as res:
        data = json.load(res)['data']

    return [Document(text=data['markdown'], metadata={'source': url})]`
        }
      },
      {
        id: 'python',
        label: 'Plain Python',
        code: {
          language: 'python',
          title: 'markdown.py',
          source: `import json
import sys
import urllib.parse
import urllib.request

# python markdown.py https://example.com
params = urllib.parse.urlencode({
    'url': sys.argv[1],
    'markdown': 'true',
    'meta': 'false',
})

with urllib.request.urlopen(f'https://api.microlink.io?{params}') as res:
    data = json.load(res)['data']

print(data['markdown'])`
        }
      }
    ]
  },
  comparison: {
    diy: 'Rolling your own means fetching HTML, running readability-lxml, converting with markdownify, and adding Playwright when a page needs JavaScript.',
    pipeline: 'Fetch HTML, then chain readability-lxml + markdownify yourself',
    browser: 'JavaScript-rendered pages need Playwright, a 300 MB browser',
    memory: 'Each browser eats hundreds of MB of RAM per worker',
    request:
      'One HTTP request: urllib from the standard library, no pip install',
    runsOn: 'Runs anywhere: AWS Lambda, Modal, containers, your laptop'
  },
  features: {
    summary:
      'one call, JSON back, and at home in anything from a notebook to a worker fleet',
    noBrowser: 'No Playwright or Selenium to install or keep patched.',
    dependencies: {
      title: 'Standard Library Only',
      description:
        'urllib and json ship with Python, so the examples run with zero pip installs and nothing to vendor.'
    },
    frameworks:
      'Drop it into FastAPI, Flask, or a LlamaIndex reader as a route or a few-line function.'
  },
  faq: {
    browser: 'Do I need Playwright or Selenium?',
    install: {
      question: 'Do I need to install a package?',
      answer: (
        <>
          <div>
            No. The examples use <code>urllib</code> and <code>json</code>{' '}
            {'from the Python standard library. If you already use'}{' '}
            <code>requests</code> or <code>httpx</code>, the same call is one
            line shorter. See the FastAPI tab above.
          </div>
        </>
      )
    },
    hosting: {
      question: 'Does it work with LangChain or LlamaIndex?',
      answer: (
        <>
          <div>
            Yes. The output is a plain markdown string, so it drops into a
            LangChain <code>Document</code> or a LlamaIndex reader in a few
            lines. See the framework tabs above.
          </div>
        </>
      )
    }
  }
})
