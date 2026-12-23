import React from 'react'

import { metadataLanding } from '../landing'

export default metadataLanding({
  lang: 'python',
  client: 'urllib',
  dependencies: 'Python 3.8+, standard library only',
  keywords:
    'python metadata api, website metadata api, url metadata python, open graph parser python, link preview api, url preview python',
  quickstart: {
    builtWith: 'urllib and json from the Python standard library',
    firstCall: 'A few lines with the standard library, no pip install to run.',
    extract: {
      language: 'python',
      title: 'extract.py',
      source: `import json
import urllib.parse
import urllib.request

params = urllib.parse.urlencode({'url': 'https://microlink.io'})

with urllib.request.urlopen(f'https://api.microlink.io?{params}') as res:
    data = json.load(res)['data']

print(data['title'])        # 'Microlink | Web scraping API for AI agents'
print(data['description'])  # 'The web scraping API for AI agents. Any URL, rendered in a real browser, returned as HTML, markdown, screenshots or PDFs over MCP or code. Free API key.'
print(data['image']['url']) # absolute URL
print(data['logo']['url'])  # absolute URL`
    },
    fields: {
      language: 'python',
      title: 'fields.py',
      source: `import json
import urllib.parse
import urllib.request

params = urllib.parse.urlencode({'url': 'https://microlink.io'})

with urllib.request.urlopen(f'https://api.microlink.io?{params}') as res:
    data = json.load(res)['data']

preview = {
    'title': data['title'],
    'description': data['description'],
    'publisher': data['publisher'],
    'author': data['author'],
    'date': data['date'],
    'lang': data['lang'],
    'image': (data.get('image') or {}).get('url'),
    'logo': (data.get('logo') or {}).get('url'),
}`
    },
    render: {
      language: 'python',
      title: 'spa.py',
      source: `import json
import urllib.parse
import urllib.request

params = urllib.parse.urlencode({
    'url': 'https://app.example.com',
    'prerender': 'true',      # render JS in a real browser first
    'waitForSelector': 'h1',  # wait until the content exists
})

with urllib.request.urlopen(f'https://api.microlink.io?{params}') as res:
    data = json.load(res)['data']

print(data['title'])`
    },
    linkPreview: {
      language: 'python',
      title: 'link_preview.py',
      source: `import json
import urllib.parse
import urllib.request

params = urllib.parse.urlencode({'url': 'https://microlink.io'})

with urllib.request.urlopen(f'https://api.microlink.io?{params}') as res:
    data = json.load(res)['data']

image = (data.get('image') or data.get('logo') or {}).get('url', '')

html = f'''
  <a href="{data['url']}" class="card">
    <img src="{image}" alt="" />
    <strong>{data['title']}</strong>
    <p>{data['description']}</p>
  </a>'''`
    }
  },
  framework: {
    uses: 'A FastAPI route, a Flask endpoint, or an enrichment worker',
    purpose: 'link previews and CRM enrichment',
    examples: [
      {
        id: 'fastapi',
        label: 'FastAPI',
        code: {
          language: 'python',
          title: 'main.py',
          source: `import httpx
from fastapi import FastAPI

app = FastAPI()

# GET /preview?url=https://microlink.io
@app.get('/preview')
async def preview(url: str):
    async with httpx.AsyncClient() as client:
        res = await client.get(
            'https://api.microlink.io', params={'url': url}
        )

    data = res.json()['data']

    return {
        'title': data['title'],
        'description': data['description'],
        'image': (data.get('image') or {}).get('url'),
        'logo': (data.get('logo') or {}).get('url'),
    }`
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

from flask import Flask, request, jsonify

app = Flask(__name__)

# GET /preview?url=https://microlink.io
@app.get('/preview')
def preview():
    params = urllib.parse.urlencode({'url': request.args['url']})

    with urllib.request.urlopen(f'https://api.microlink.io?{params}') as res:
        data = json.load(res)['data']

    return jsonify({
        'title': data['title'],
        'description': data['description'],
        'image': (data.get('image') or {}).get('url'),
    })`
        }
      },
      {
        id: 'enrichment',
        label: 'Enrichment',
        code: {
          language: 'python',
          title: 'enrich.py',
          source: `import json
import urllib.parse
import urllib.request

# Enrich a list of company URLs with metadata
def enrich(urls):
    rows = []
    for url in urls:
        params = urllib.parse.urlencode({'url': url})

        with urllib.request.urlopen(
            f'https://api.microlink.io?{params}'
        ) as res:
            data = json.load(res)['data']

        rows.append({
            'url': url,
            'title': data['title'],
            'description': data['description'],
            'logo': (data.get('logo') or {}).get('url'),
        })

    return rows`
        }
      },
      {
        id: 'python',
        label: 'Plain Python',
        code: {
          language: 'python',
          title: 'metadata.py',
          source: `import json
import sys
import urllib.parse
import urllib.request

# python metadata.py https://microlink.io
params = urllib.parse.urlencode({'url': sys.argv[1]})

with urllib.request.urlopen(f'https://api.microlink.io?{params}') as res:
    data = json.load(res)['data']

print(json.dumps(data, indent=2))`
        }
      }
    ]
  },
  comparison: {
    diy: 'Rolling your own means fetching HTML, parsing Open Graph and Twitter Cards with BeautifulSoup, merging JSON-LD and oEmbed, and adding Playwright for JavaScript-injected tags.',
    request:
      'One HTTP request: urllib from the standard library, no pip install'
  },
  features: {
    summary:
      'one call, JSON back, and at home in anything from a notebook to a worker fleet',
    dependencies: {
      title: 'Standard Library Only',
      description:
        'urllib and json ship with Python, so the examples run with zero pip installs and nothing to vendor.'
    },
    frameworks:
      'Drop it into FastAPI, Flask, or an enrichment worker as a route or a few-line function.'
  },
  faq: {
    install: {
      question: 'Do I need to install a package?',
      answer: (
        <>
          <div>
            No. The examples use urllib and json from the Python standard
            library. If you already use requests or httpx, the same call is one
            line shorter. See the FastAPI tab above.
          </div>
        </>
      )
    }
  }
})
