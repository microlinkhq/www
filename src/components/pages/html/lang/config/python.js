import React from 'react'

import { htmlLanding } from '../landing'

export default htmlLanding({
  lang: 'python',
  client: 'urllib',
  dependencies: 'Python 3.8+, standard library only',
  keywords:
    'python html api, html api, get html from url python, render html api, scrape html python, website to html python',
  quickstart: {
    builtWith: 'urllib and json from the Python standard library',
    firstCall:
      'A few lines with the standard library: no pip install, no Chromium download.',
    extract: {
      language: 'python',
      title: 'fetch.py',
      source: `import json
import urllib.parse
import urllib.request

params = urllib.parse.urlencode({
    'url': 'https://microlink.io',
    'data.html.attr': 'html'
})

with urllib.request.urlopen(f'https://api.microlink.io?{params}') as res:
    data = json.load(res)['data']

print(len(data['html']))   # full rendered document
print(data['html'][:15])   # '<!DOCTYPE html>'`
    },
    scope: {
      language: 'python',
      title: 'selector.py',
      source: `import json
import urllib.parse
import urllib.request

params = urllib.parse.urlencode({
    'url': 'https://microlink.io/blog',
    'data.html.attr': 'html',
    'data.html.selector': 'main'  # only the <main> subtree
})

with urllib.request.urlopen(f'https://api.microlink.io?{params}') as res:
    data = json.load(res)['data']

# No nav, no footer, just the content you asked for
print(data['html'])`
    },
    render: {
      language: 'python',
      title: 'spa.py',
      source: `import json
import urllib.parse
import urllib.request

params = urllib.parse.urlencode({
    'url': 'https://app.example.com',
    'data.html.attr': 'html',
    'prerender': 'true',          # render JS in a real browser first
    'waitForSelector': 'h1'       # capture only when the content exists
})

with urllib.request.urlopen(f'https://api.microlink.io?{params}') as res:
    data = json.load(res)['data']

print(data['html'])`
    },
    embed: {
      language: 'python',
      title: 'raw.py',
      source: `import urllib.parse
import urllib.request

params = urllib.parse.urlencode({
    'url': 'https://microlink.io',
    'data.html.attr': 'html',
    'embed': 'html'  # respond with text/html, no JSON
})

with urllib.request.urlopen(f'https://api.microlink.io?{params}') as res:
    html = res.read().decode()  # ready to serve or store`
    }
  },
  framework: {
    uses: 'A FastAPI route, a Flask endpoint, or a page archiver',
    examples: [
      {
        id: 'fastapi',
        label: 'FastAPI',
        code: {
          language: 'python',
          title: 'main.py',
          source: `from fastapi import FastAPI
from fastapi.responses import HTMLResponse
import json
import urllib.parse
import urllib.request

app = FastAPI()

@app.get('/render')
def render(url: str):
    params = urllib.parse.urlencode({'url': url, 'data.html.attr': 'html'})
    with urllib.request.urlopen(f'https://api.microlink.io?{params}') as res:
        data = json.load(res)['data']
    return HTMLResponse(data['html'])`
        }
      },
      {
        id: 'flask',
        label: 'Flask',
        code: {
          language: 'python',
          title: 'app.py',
          source: `from flask import Flask, Response, request
import json
import urllib.parse
import urllib.request

app = Flask(__name__)

@app.route('/render')
def render():
    params = urllib.parse.urlencode({
        'url': request.args['url'],
        'data.html.attr': 'html'
    })
    with urllib.request.urlopen(f'https://api.microlink.io?{params}') as res:
        data = json.load(res)['data']
    return Response(data['html'], mimetype='text/html')`
        }
      },
      {
        id: 'archive',
        label: 'Archiver',
        code: {
          language: 'python',
          title: 'archive.py',
          source: `import json
import urllib.parse
import urllib.request

# Save a fully rendered copy of a page
def archive(url, path):
    params = urllib.parse.urlencode({'url': url, 'data.html.attr': 'html'})
    with urllib.request.urlopen(f'https://api.microlink.io?{params}') as res:
        data = json.load(res)['data']

    with open(path, 'w') as f:
        f.write(data['html'])
    return path`
        }
      },
      {
        id: 'python',
        label: 'Plain Python',
        code: {
          language: 'python',
          title: 'html.py',
          source: `# python html.py https://microlink.io
import json
import sys
import urllib.parse
import urllib.request

params = urllib.parse.urlencode({
    'url': sys.argv[1],
    'data.html.attr': 'html'
})

with urllib.request.urlopen(f'https://api.microlink.io?{params}') as res:
    data = json.load(res)['data']

print(data['html'])`
        }
      }
    ]
  },
  comparison: {
    diy: 'Rolling your own means running Playwright or Selenium, shipping a 300 MB Chromium binary, writing per-site wait logic, and fighting antibot walls.'
  },
  features: {
    summary:
      'one call, JSON back, and at home in anything from a script to a web framework',
    dependencies: {
      title: 'Standard Library Only',
      description:
        'urllib and json ship with Python, so the examples run with no pip install and no Chromium binary to manage.'
    },
    frameworks:
      'Drop it into FastAPI, Flask, or an archive worker as a route or a few-line function.'
  },
  faq: {
    install: {
      question: 'Do I need to install a package or a browser?',
      answer: (
        <>
          <div>
            No. The examples use urllib and json from the Python standard
            library, and rendering runs on Microlink: no Playwright, no
            Selenium, no Chromium to manage.
          </div>
        </>
      )
    }
  }
})
