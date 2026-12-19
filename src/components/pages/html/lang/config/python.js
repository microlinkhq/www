import React from 'react'
import { Link } from 'components/elements/Link'
import { FREE_PLAN_REQUESTS_PER_DAY } from 'helpers/free-tier'

const Accent = ({ children }) => (
  <span style={{ color: '#7048e8' }}>{children}</span>
)

const PAGE_URL = 'https://microlink.io/html/python'

const python = {
  lang: 'python',
  label: 'Python',

  meta: {
    title: 'Python HTML API: Get Rendered HTML from Any URL',
    description:
      'Get the fully rendered HTML of any URL in Python with a single HTTP request: real browser rendering, selector scoping, no headless browser to run. Free to start.',
    structured: [
      {
        '@context': 'https://schema.org',
        '@type': 'TechArticle',
        '@id': `${PAGE_URL}#article`,
        headline: 'HTML Extraction API for Python',
        name: 'HTML Extraction API for Python',
        description:
          'A developer guide to getting the rendered HTML of any URL programmatically in Python over the Microlink REST API: request, selector scoping, JavaScript rendering, and framework integration without running a headless browser.',
        url: PAGE_URL,
        inLanguage: 'en',
        proficiencyLevel: 'Beginner',
        dependencies: 'Python 3.8+, standard library only',
        keywords:
          'python html api, html api, get html from url python, render html api, scrape html python, website to html python',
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
          name: 'Microlink HTML API',
          url: 'https://microlink.io/html',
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
            name: 'HTML API',
            item: 'https://microlink.io/html'
          },
          {
            '@type': 'ListItem',
            position: 3,
            name: 'Python',
            item: PAGE_URL
          }
        ]
      },
      {
        '@context': 'https://schema.org',
        '@type': 'HowTo',
        '@id': `${PAGE_URL}#howto`,
        name: 'How to get the rendered HTML of any URL in Python',
        description:
          'Get the fully rendered HTML of any URL in Python with one HTTP request to the Microlink API in three steps.',
        tool: [
          { '@type': 'HowToTool', name: 'Python' },
          { '@type': 'HowToTool', name: 'urllib' }
        ],
        step: [
          {
            '@type': 'HowToStep',
            position: 1,
            name: 'Send the request',
            text: 'Make an HTTP GET to api.microlink.io with the url and data.html.attr=html parameters.',
            url: `${PAGE_URL}#quickstart`
          },
          {
            '@type': 'HowToStep',
            position: 2,
            name: 'Read the HTML',
            text: 'Decode the JSON response and read the rendered markup from data.html.'
          },
          {
            '@type': 'HowToStep',
            position: 3,
            name: 'Use the HTML',
            text: 'Archive the page, serve it, or feed it to your parser of choice.'
          }
        ]
      }
    ]
  },

  breadcrumb: [{ label: 'HTML API', href: '/html' }, { label: 'Python' }],

  hero: {
    title: (
      <>
        <Accent>Python</Accent> HTML API
      </>
    ),
    subtitle:
      'The rendered HTML API for Python apps and AI agents. Any URL, returned as HTML with one HTTP request. Real Chromium under the hood, none to maintain.',
    demoAlt: 'Python HTML API example',
    primaryCta: { label: 'Get your free API key', cta: 'html-python:primary' },
    secondaryCta: {
      label: 'Read the docs',
      href: '/docs/api/getting-started/overview'
    }
  },

  quickstart: {
    title: (
      <>
        Get <Accent>HTML</Accent> in Python
      </>
    ),
    caption:
      'No package and no browser. The Microlink REST API renders any URL and returns the HTML with a single HTTP GET. Here it is with urllib and json from the Python standard library.',
    steps: [
      {
        title: 'Extract any URL',
        description:
          'A few lines with the standard library: no pip install, no Chromium download. Point it at a page and read the rendered HTML from the JSON response.',
        code: {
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
        }
      },
      {
        title: 'Scope to a selector',
        description:
          'Return the whole document or only the subtree you need: smaller responses, less parsing and lower token cost downstream.',
        code: {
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
        }
      },
      {
        title: 'Render JavaScript pages',
        description:
          'Client-rendered apps only produce their markup after JavaScript runs. Prerender in a real browser and wait for it, still one request.',
        code: {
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
        }
      },
      {
        title: 'Serve the raw HTML',
        description:
          'Ask for embed=html and the API answers with text/html directly. Proxy it straight to a browser or write it to a file.',
        code: {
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
      'A FastAPI route, a Flask endpoint, or a page archiver: the same request becomes your own rendering endpoint.',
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
    title: (
      <>
        Skip the <Accent>browser-farm</Accent> ops
      </>
    ),
    caption:
      'Rolling your own means running Playwright or Selenium, shipping a 300 MB Chromium binary, writing per-site wait logic, and fighting antibot walls. The API returns the rendered HTML of any page without any of the moving parts.',
    columns: [
      {
        tone: 'negative',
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
      {
        tone: 'positive',
        heading: 'Microlink for Python',
        points: [
          'One HTTP request, no rendering infrastructure to run',
          'Fully rendered HTML from managed Chromium, JS included',
          'Selector scoping to return only the subtree you need',
          'Antibot and CAPTCHA resolution handled for you',
          'Cached responses from a global edge network',
          'Autoscaled fleet with a 99.9% uptime SLA on paid plans'
        ]
      }
    ]
  },

  features: {
    title: (
      <>
        Built for the way you write <Accent>Python</Accent>.
      </>
    ),
    caption: (
      <>
        A REST API that feels native in Python: one call, JSON back, and at home
        in anything from a script to a web framework. Read the{' '}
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
        title: 'Standard Library Only',
        description:
          'urllib and json ship with Python, so the examples run with no pip install and no Chromium binary to manage.'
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
          'Drop it into FastAPI, Flask, or an archive worker as a route or a few-line function.'
      },
      {
        title: 'Zero Infrastructure',
        description:
          'Managed Headless Chrome, autoscaled and load-balanced. No browser pool, no servers, no patching to maintain.'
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
      'Paste a URL and see the rendered output before you write a line of Python.',
    cta: {
      label: 'Open the live demo',
      href: '/html'
    }
  },

  faq: {
    title: 'Python HTML API FAQ',
    caption: (
      <>
        Everything Python developers ask before integrating the Microlink HTML
        API.
      </>
    ),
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
              No. The examples use urllib and json from the Python standard
              library, and rendering runs on Microlink: no Playwright, no
              Selenium, no Chromium to manage.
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
      {
        question: 'Is there a free tier or do I need an API key?',
        answer: (
          <>
            <div>
              Yes, and it is free: sign up for an API key and you get{' '}
              {FREE_PLAN_REQUESTS_PER_DAY}&nbsp;requests per day with proxy,
              headers and ttl, no credit card. Add it as x-api-key and start
              extracting.
            </div>
            <div>
              When you need more volume, pick a paid plan: same key, bigger
              quota. See <Link href='/pricing'>pricing</Link> for the limits.
            </div>
          </>
        )
      },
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
  },

  cta: {
    title: (
      <>
        Start <Accent>extracting</Accent> in Python
      </>
    ),
    caption: `Sign up for a free API key: ${FREE_PLAN_REQUESTS_PER_DAY}\u00a0requests per day with proxy, headers and ttl, no credit card. Send your first request and get HTML back in minutes.`,
    primary: {
      label: 'Get your free API key',
      cta: 'html-python:footer-cta'
    },
    secondary: {
      label: 'Read the API docs',
      href: '/docs/api/getting-started/overview'
    },
    badges: [
      'Free API key',
      `${FREE_PLAN_REQUESTS_PER_DAY} requests/day`,
      'No credit card'
    ]
  }
}

export default python
