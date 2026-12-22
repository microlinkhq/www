import React from 'react'

import { Link } from 'components/elements/Link'
import { freeKeyQuestion } from 'components/patterns/LangLandingPage/free-key'

import { metadataLanding } from '../landing'

export default metadataLanding({
  lang: 'ruby',
  meta: {
    title: 'Ruby Metadata API: Extract Metadata from Any URL',
    description:
      'Extract title, description, image and logo from any URL in Ruby with a single HTTP request. No HTML parsing, no headless browser. Open Graph, Twitter Cards and JSON-LD merged. Free to start.'
  },
  article: {
    description:
      'A developer guide to extracting website metadata programmatically in Ruby over the Microlink REST API: request, extract, framework integration, and link previews without parsing HTML or running a headless browser.',
    dependencies: 'Ruby 3.0+, standard library only',
    keywords:
      'ruby metadata api, website metadata api, url metadata ruby, open graph parser ruby, link preview api, url preview rails'
  },
  howTo: {
    description:
      'Extract title, description, image and logo from any URL in Ruby with one HTTP request to the Microlink API in three steps.',
    client: 'Net::HTTP',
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
    'The metadata API for Ruby apps and AI agents. Any URL, returned as title, description, image and logo with one HTTP request. No HTML parsing, no tag soup, no browser to maintain.',
  quickstart: {
    caption:
      'No gem and no parser. The Microlink REST API turns any URL into normalized metadata with a single HTTP GET. Here it is with Net::HTTP and JSON from the Ruby standard library.',
    steps: [
      {
        title: 'Extract any URL',
        description:
          'A few lines with the standard library, no gem to add. Point it at a page and read the metadata from the JSON response.',
        code: {
          language: 'ruby',
          title: 'extract.rb',
          source: `require 'json'
require 'net/http'
require 'uri'

uri = URI('https://api.microlink.io')
uri.query = URI.encode_www_form(url: 'https://microlink.io')

data = JSON.parse(Net::HTTP.get(uri))['data']

puts data['title']        # 'Microlink | Web scraping API for AI agents'
puts data['description']  # 'The web scraping API for AI agents. Any URL, rendered in a real browser, returned as HTML, markdown, screenshots or PDFs over MCP or code. Free API key.'
puts data.dig('image', 'url') # absolute URL
puts data.dig('logo', 'url')  # absolute URL`
        }
      },
      {
        title: 'Pick the fields you need',
        description:
          'Title, description, publisher, author, date, lang, image and logo all come back in one call. Build exactly the object your product needs.',
        code: {
          language: 'ruby',
          title: 'fields.rb',
          source: `require 'json'
require 'net/http'
require 'uri'

uri = URI('https://api.microlink.io')
uri.query = URI.encode_www_form(url: 'https://microlink.io')

data = JSON.parse(Net::HTTP.get(uri))['data']

preview = {
  title: data['title'],
  description: data['description'],
  publisher: data['publisher'],
  author: data['author'],
  date: data['date'],
  lang: data['lang'],
  image: data.dig('image', 'url'),
  logo: data.dig('logo', 'url')
}`
        }
      },
      {
        title: 'Render JavaScript pages',
        description:
          'Tags injected by client-side JavaScript only exist after the page renders. Prerender with a real browser and wait for them, still one request.',
        code: {
          language: 'ruby',
          title: 'spa.rb',
          source: `require 'json'
require 'net/http'
require 'uri'

uri = URI('https://api.microlink.io')
uri.query = URI.encode_www_form(
  url: 'https://app.example.com',
  prerender: true,          # render JS in a real browser first
  waitForSelector: 'h1'     # wait until the content exists
)

data = JSON.parse(Net::HTTP.get(uri))['data']

puts data['title']`
        }
      },
      {
        title: 'Build a link preview',
        description:
          'Image and logo come back as absolute URLs to the original files. Drop them straight into an img tag and you have a link preview.',
        code: {
          language: 'ruby',
          title: 'link_preview.rb',
          source: `require 'json'
require 'net/http'
require 'uri'

uri = URI('https://api.microlink.io')
uri.query = URI.encode_www_form(url: 'https://microlink.io')

data = JSON.parse(Net::HTTP.get(uri))['data']
image = data.dig('image', 'url') || data.dig('logo', 'url')

puts <<~HTML
  <a href="#{data['url']}" class="card">
    <img src="#{image}" alt="" />
    <strong>#{data['title']}</strong>
    <p>#{data['description']}</p>
  </a>
HTML`
        }
      }
    ]
  },
  framework: {
    caption:
      'A Rails controller, a Sinatra route, or a Sidekiq job: the same request becomes your own metadata endpoint for link previews and enrichment.',
    examples: [
      {
        id: 'rails',
        label: 'Rails',
        code: {
          language: 'ruby',
          title: 'app/controllers/previews_controller.rb',
          source: `class PreviewsController < ApplicationController
  # GET /preview?url=https://microlink.io
  def show
    uri = URI('https://api.microlink.io')
    uri.query = URI.encode_www_form(url: params.require(:url))

    data = JSON.parse(Net::HTTP.get(uri))['data']

    render json: {
      title: data['title'],
      description: data['description'],
      image: data.dig('image', 'url'),
      logo: data.dig('logo', 'url')
    }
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
require 'json'
require 'net/http'
require 'uri'

# GET /preview?url=https://microlink.io
get '/preview' do
  uri = URI('https://api.microlink.io')
  uri.query = URI.encode_www_form(url: params[:url])

  data = JSON.parse(Net::HTTP.get(uri))['data']

  content_type :json
  {
    title: data['title'],
    description: data['description'],
    image: data.dig('image', 'url')
  }.to_json
end`
        }
      },
      {
        id: 'sidekiq',
        label: 'Sidekiq',
        code: {
          language: 'ruby',
          title: 'app/workers/enrich_worker.rb',
          source: `class EnrichWorker
  include Sidekiq::Job

  def perform(company_id)
    company = Company.find(company_id)

    uri = URI('https://api.microlink.io')
    uri.query = URI.encode_www_form(url: company.website)

    data = JSON.parse(Net::HTTP.get(uri))['data']

    company.update!(
      description: data['description'],
      logo_url: data.dig('logo', 'url')
    )
  end
end`
        }
      },
      {
        id: 'ruby',
        label: 'Plain Ruby',
        code: {
          language: 'ruby',
          title: 'metadata.rb',
          source: `require 'json'
require 'net/http'
require 'uri'

# ruby metadata.rb https://microlink.io
uri = URI('https://api.microlink.io')
uri.query = URI.encode_www_form(url: ARGV.fetch(0))

data = JSON.parse(Net::HTTP.get(uri))['data']

puts JSON.pretty_generate(data)`
        }
      }
    ]
  },
  comparison: {
    caption:
      'Rolling your own means fetching HTML, parsing Open Graph and Twitter Cards with Nokogiri, merging JSON-LD and oEmbed, and wiring Selenium or Ferrum for JavaScript-injected tags. The API gives you normalized metadata from any page without any of the moving parts.',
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
      'One HTTP request: Net::HTTP from the standard library, no gem to add',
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
        A REST API that feels native in Ruby: one call, JSON back, and at home
        in anything from a Rake task to a Rails app. Read the{' '}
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
        title: 'Standard Library Only',
        description:
          'Net::HTTP and JSON ship with Ruby, so the examples work with zero dependencies and nothing to compile.'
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
          'Drop it into Rails, Sinatra, or a Sidekiq job as a controller action, route, or worker in a few lines.'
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
        question: 'Do I need to install a gem?',
        answer: (
          <>
            <div>
              No. Net::HTTP and JSON are part of the Ruby standard library, so
              the examples work with zero dependencies. If you already use
              faraday or httparty, the same request translates directly.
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
