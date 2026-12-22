import React from 'react'

import { Link } from 'components/elements/Link'
import { freeKeyQuestion } from 'components/patterns/LangLandingPage/free-key'

import { htmlLanding } from '../landing'

export default htmlLanding({
  lang: 'ruby',
  meta: {
    title: 'Ruby HTML API: Get Rendered HTML from Any URL',
    description:
      'Get the fully rendered HTML of any URL in Ruby with a single HTTP request: real browser rendering, selector scoping, no headless browser to run. Free to start.'
  },
  article: {
    description:
      'A developer guide to getting the rendered HTML of any URL programmatically in Ruby over the Microlink REST API: request, selector scoping, JavaScript rendering, and framework integration without running a headless browser.',
    dependencies: 'Ruby 3+, standard library only',
    keywords:
      'ruby html api, html api, get html from url ruby, render html api, scrape html ruby, website to html ruby'
  },
  howTo: {
    description:
      'Get the fully rendered HTML of any URL in Ruby with one HTTP request to the Microlink API in three steps.',
    client: 'Net::HTTP',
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
    'The rendered HTML API for Ruby apps and AI agents. Any URL, returned as HTML with one HTTP request. Real Chromium under the hood, none to maintain.',
  quickstart: {
    caption:
      'No gem and no browser. The Microlink REST API renders any URL and returns the HTML with a single HTTP GET. Here it is with Net::HTTP and JSON from the Ruby standard library.',
    steps: [
      {
        title: 'Extract any URL',
        description:
          'A few lines with the standard library: no gem to add, no Chromium download. Point it at a page and read the rendered HTML from the JSON response.',
        code: {
          language: 'ruby',
          title: 'fetch.rb',
          source: `require 'json'
require 'net/http'
require 'uri'

uri = URI('https://api.microlink.io')
uri.query = URI.encode_www_form(
  url: 'https://microlink.io',
  :'data.html.attr' => 'html'
)

data = JSON.parse(Net::HTTP.get(uri))['data']

puts data['html'].length  # full rendered document
puts data['html'][0, 15]  # '<!DOCTYPE html>'`
        }
      },
      {
        title: 'Scope to a selector',
        description:
          'Return the whole document or only the subtree you need: smaller responses, less parsing and lower token cost downstream.',
        code: {
          language: 'ruby',
          title: 'selector.rb',
          source: `require 'json'
require 'net/http'
require 'uri'

uri = URI('https://api.microlink.io')
uri.query = URI.encode_www_form(
  url: 'https://microlink.io/blog',
  :'data.html.attr' => 'html',
  :'data.html.selector' => 'main' # only the <main> subtree
)

data = JSON.parse(Net::HTTP.get(uri))['data']

# No nav, no footer, just the content you asked for
puts data['html']`
        }
      },
      {
        title: 'Render JavaScript pages',
        description:
          'Client-rendered apps only produce their markup after JavaScript runs. Prerender in a real browser and wait for it, still one request.',
        code: {
          language: 'ruby',
          title: 'spa.rb',
          source: `require 'json'
require 'net/http'
require 'uri'

uri = URI('https://api.microlink.io')
uri.query = URI.encode_www_form(
  url: 'https://app.example.com',
  :'data.html.attr' => 'html',
  prerender: 'true',          # render JS in a real browser first
  waitForSelector: 'h1'       # capture only when the content exists
)

data = JSON.parse(Net::HTTP.get(uri))['data']

puts data['html']`
        }
      },
      {
        title: 'Serve the raw HTML',
        description:
          'Ask for embed=html and the API answers with text/html directly. Proxy it straight to a browser or write it to a file.',
        code: {
          language: 'ruby',
          title: 'raw.rb',
          source: `require 'net/http'
require 'uri'

uri = URI('https://api.microlink.io')
uri.query = URI.encode_www_form(
  url: 'https://microlink.io',
  :'data.html.attr' => 'html',
  embed: 'html' # respond with text/html, no JSON
)

html = Net::HTTP.get(uri) # ready to serve or store`
        }
      }
    ]
  },
  framework: {
    caption:
      'A Rails controller, a Sinatra endpoint, or a Sidekiq archiver: the same request becomes your own rendering endpoint.',
    examples: [
      {
        id: 'rails',
        label: 'Rails',
        code: {
          language: 'ruby',
          title: 'app/controllers/renders_controller.rb',
          source: `class RendersController < ApplicationController
  # GET /render?url=https://microlink.io
  def show
    uri = URI('https://api.microlink.io')
    uri.query = URI.encode_www_form(
      url: params[:url],
      :'data.html.attr' => 'html'
    )

    data = JSON.parse(Net::HTTP.get(uri))['data']
    render html: data['html'].html_safe
  end
end`
        }
      },
      {
        id: 'sinatra',
        label: 'Sinatra',
        code: {
          language: 'ruby',
          title: 'app.rb',
          source: `require 'sinatra'

# GET /render?url=https://microlink.io
get '/render' do
  uri = URI('https://api.microlink.io')
  uri.query = URI.encode_www_form(
    url: params[:url],
    :'data.html.attr' => 'html'
  )

  data = JSON.parse(Net::HTTP.get(uri))['data']
  content_type :html
  data['html']
end`
        }
      },
      {
        id: 'sidekiq',
        label: 'Sidekiq',
        code: {
          language: 'ruby',
          title: 'app/jobs/archive_page_job.rb',
          source: `class ArchivePageJob
  include Sidekiq::Job

  # Save a fully rendered copy of a page
  def perform(url, path)
    uri = URI('https://api.microlink.io')
    uri.query = URI.encode_www_form(
      url: url,
      :'data.html.attr' => 'html'
    )

    data = JSON.parse(Net::HTTP.get(uri))['data']
    File.write(path, data['html'])
  end
end`
        }
      },
      {
        id: 'ruby',
        label: 'Plain Ruby',
        code: {
          language: 'ruby',
          title: 'html.rb',
          source: `# ruby html.rb https://microlink.io
require 'json'
require 'net/http'
require 'uri'

uri = URI('https://api.microlink.io')
uri.query = URI.encode_www_form(
  url: ARGV[0],
  :'data.html.attr' => 'html'
)

data = JSON.parse(Net::HTTP.get(uri))['data']
puts data['html']`
        }
      }
    ]
  },
  comparison: {
    caption:
      'Rolling your own means running Ferrum or Cuprite against your own Chromium, writing per-site wait logic, and fighting antibot walls. The API returns the rendered HTML of any page without any of the moving parts.',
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
        A REST API that feels native in Ruby: one call, JSON back, and at home
        in anything from a script to a background job. Read the{' '}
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
          'Net::HTTP and JSON ship with Ruby, so the examples work with zero gems and no browser to manage.'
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
          'Drop it into Rails, Sinatra, or a Sidekiq job as a controller action or a few-line worker.'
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
        question: 'Do I need to install a gem or a browser?',
        answer: (
          <>
            <div>
              No. Net::HTTP and JSON are part of the Ruby standard library, and
              rendering runs on Microlink: no Ferrum, no Cuprite, no Chromium
              binary to manage.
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
