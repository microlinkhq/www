import React from 'react'

import { Link } from 'components/elements/Link'
import { freeKeyQuestion } from 'components/patterns/LangLandingPage/free-key'

import { markdownLanding } from '../landing'

export default markdownLanding({
  lang: 'ruby',
  meta: {
    title: 'Ruby URL to Markdown API: Convert Any Website in Code',
    description:
      'Convert any URL to clean markdown in Ruby with a single HTTP request. No headless browser, no readability pipeline to maintain. Built for LLM ingestion, RAG and agents. Free to start.'
  },
  article: {
    description:
      'A developer guide to converting web pages to clean markdown programmatically in Ruby over the Microlink REST API: request, convert, framework integration, and LLM pipelines without running a headless browser or a readability pipeline.',
    dependencies: 'Ruby 3.0+, standard library only',
    keywords:
      'ruby url to markdown, url to markdown api, html to markdown ruby, llm ingestion ruby, rag pipeline web data, convert webpage to markdown rails'
  },
  howTo: {
    description:
      'Convert any URL to clean markdown in Ruby with one HTTP request to the Microlink API in three steps.',
    client: 'Net::HTTP',
    steps: [
      {
        name: 'Send the request',
        text: 'Make an HTTP GET to api.microlink.io with the url and markdown parameters.'
      },
      {
        name: 'Read the markdown',
        text: 'Decode the JSON response and read the markdown string from data.markdown.'
      },
      {
        name: 'Use the markdown',
        text: 'Feed it to your LLM, RAG index, or save it as a .md file.'
      }
    ]
  },
  subtitle:
    'The Markdown API for Ruby apps and AI agents. Web pages, PDFs and Office files, returned as clean Markdown with one HTTP request. No headless browser, no readability pipeline, no servers to maintain.',
  quickstart: {
    caption:
      'No gem and no browser. The Microlink REST API turns any URL into clean markdown with a single HTTP GET. Here it is with Net::HTTP and JSON from the Ruby standard library.',
    steps: [
      {
        title: 'Convert any URL',
        description:
          'A few lines with the standard library: no gem to add. Point it at a page and read the markdown string from the JSON response.',
        code: {
          language: 'ruby',
          title: 'convert.rb',
          source: `require 'json'
require 'net/http'
require 'uri'

uri = URI('https://api.microlink.io')
uri.query = URI.encode_www_form(
  url: 'https://example.com',
  'markdown': 'true',
  meta: false # skip metadata extraction for a faster response
)

res = JSON.parse(Net::HTTP.get(uri))

puts res.dig('data', 'markdown')`
        }
      },
      {
        title: 'Scope the extraction',
        description:
          'Pass a CSS selector to keep just the article body and drop headers, footers, and sidebars: fewer tokens, better embeddings.',
        code: {
          language: 'ruby',
          title: 'scoped.rb',
          source: `require 'json'
require 'net/http'
require 'uri'

uri = URI('https://api.microlink.io')
uri.query = URI.encode_www_form(
  url: 'https://example.com/blog/post',
  'markdown': 'true',
  'markdown.selector': 'article', # keep just the article body
  meta: false
)

res = JSON.parse(Net::HTTP.get(uri))

puts res.dig('data', 'markdown')`
        }
      },
      {
        title: 'Render JavaScript pages',
        description:
          'Client-side rendered content only exists after JavaScript runs. Prerender with a real browser and wait for the content, still one request.',
        code: {
          language: 'ruby',
          title: 'spa.rb',
          source: `require 'json'
require 'net/http'
require 'uri'

uri = URI('https://api.microlink.io')
uri.query = URI.encode_www_form(
  'url' => 'https://app.example.com/docs',
  'markdown' => 'true',
  'markdown.selector' => 'main',
  'prerender' => 'true',        # render JS in a real browser first
  'waitForSelector' => 'main h1', # wait until the content exists
  'meta' => 'false'
)

res = JSON.parse(Net::HTTP.get(uri))

puts res.dig('data', 'markdown')`
        }
      },
      {
        title: 'Get markdown back directly',
        description:
          'Skip the JSON envelope entirely: embed=markdown returns the page as text/markdown, ready to write into a file or a prompt.',
        code: {
          language: 'ruby',
          title: 'embed.rb',
          source: `require 'net/http'
require 'uri'

uri = URI('https://api.microlink.io')
uri.query = URI.encode_www_form(
  url: 'https://example.com',
  'markdown': 'true',
  meta: false,
  embed: 'markdown' # respond with text/markdown instead of JSON
)

File.write('page.md', Net::HTTP.get(uri))`
        }
      }
    ]
  },
  framework: {
    caption:
      'A Rails controller, a Sinatra route, or a Sidekiq job: the same request becomes your own URL-to-markdown primitive for agents and RAG pipelines.',
    examples: [
      {
        id: 'rails',
        label: 'Rails',
        code: {
          language: 'ruby',
          title: 'app/controllers/markdown_controller.rb',
          source: `class MarkdownController < ApplicationController
  # GET /markdown?url=https://example.com
  def show
    uri = URI('https://api.microlink.io')
    uri.query = URI.encode_www_form(
      url: params.require(:url),
      'markdown': 'true',
      meta: false
    )

    res = JSON.parse(Net::HTTP.get(uri))

    render plain: res.dig('data', 'markdown'),
           content_type: 'text/markdown'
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
require 'net/http'
require 'uri'

# GET /markdown?url=https://example.com
get '/markdown' do
  uri = URI('https://api.microlink.io')
  uri.query = URI.encode_www_form(
    url: params[:url],
    'markdown': 'true',
    meta: false,
    embed: 'markdown'
  )

  content_type 'text/markdown'
  Net::HTTP.get(uri)
end`
        }
      },
      {
        id: 'sidekiq',
        label: 'Sidekiq',
        code: {
          language: 'ruby',
          title: 'app/workers/markdown_worker.rb',
          source: `class MarkdownWorker
  include Sidekiq::Job

  def perform(target_url)
    uri = URI('https://api.microlink.io')
    uri.query = URI.encode_www_form(
      url: target_url,
      'markdown': 'true',
      'markdown.selector': 'article',
      meta: false
    )

    res = JSON.parse(Net::HTTP.get(uri))

    File.write(
      Rails.root.join('tmp', 'page.md'),
      res.dig('data', 'markdown')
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
          title: 'markdown.rb',
          source: `require 'json'
require 'net/http'
require 'uri'

# ruby markdown.rb https://example.com
uri = URI('https://api.microlink.io')
uri.query = URI.encode_www_form(
  url: ARGV.fetch(0),
  'markdown': 'true',
  meta: false
)

res = JSON.parse(Net::HTTP.get(uri))

puts res.dig('data', 'markdown')`
        }
      }
    ]
  },
  comparison: {
    caption:
      'Rolling your own means fetching HTML, running a readability extractor, converting to markdown, and wiring Selenium or Ferrum when a page needs JavaScript. The API gives you clean markdown from any page without any of the moving parts.',
    selfHosted: {
      heading: 'DIY extraction pipeline',
      points: [
        'Fetch HTML, then chain a readability + markdown converter yourself',
        'Every site breaks your selectors in its own special way',
        'JavaScript-rendered pages need Selenium, Ferrum or Cuprite plus Chrome',
        'Each browser eats hundreds of MB of RAM; Puma workers stall',
        'You build the queueing, retries, caching and autoscaling',
        'Output quality drifts as sites change; you own the fixes'
      ]
    },
    microlink: [
      'One HTTP request: Net::HTTP from the standard library, no gem to add',
      'Runs anywhere: Heroku, Rails, serverless, containers, your laptop',
      'Real browser rendering built in with prerender=true',
      'CSS selector scoping keeps tokens focused on the content',
      'Cached responses from a global edge network',
      'Autoscaled fleet with a 99.9% uptime SLA on paid plans'
    ]
  },
  features: {
    caption: (
      <>
        A REST API that feels native in Ruby: one call, JSON back, and at home
        in anything from a Rake task to a Rails app. Read the{' '}
        <Link href='/docs/guides/content-conversion/url-to-markdown'>
          URL to Markdown guide
        </Link>{' '}
        to go deeper.
      </>
    ),
    items: [
      {
        title: 'No Browser to Install',
        description:
          'No headless browser to install or keep patched. JavaScript rendering runs on Microlink’s side with prerender=true.'
      },
      {
        title: 'Standard Library Only',
        description:
          'Net::HTTP and JSON ship with Ruby, so the examples work with zero dependencies and nothing to compile.'
      },
      {
        title: 'LLM-Ready Output',
        description:
          'Clean markdown instead of HTML noise: about 80% fewer tokens, so agents spend context on meaning, not markup.'
      },
      {
        title: 'CSS Selector Scoping',
        description:
          'Extract the whole page or narrow to article, main, or any selector: precise content targeting for better embeddings.'
      },
      {
        title: 'JavaScript Rendering',
        description:
          'SPAs and client-rendered docs are rendered in a real browser first, with waitForSelector to catch late content.'
      },
      {
        title: 'Documents Too',
        description:
          'Point it at a PDF or an office file (docx, xlsx, pptx) and the content is converted to markdown the same way.'
      },
      {
        title: 'Framework Friendly',
        description:
          'Drop it into Rails, Sinatra, or a Sidekiq job as a controller action, route, or worker in a few lines.'
      },
      {
        title: 'text/markdown Responses',
        description:
          'embed=markdown returns the page as text/markdown. Pipe it straight into a file, a queue, or a prompt.'
      }
    ]
  },
  faq: {
    questions: [
      {
        question: 'Do I need a headless browser?',
        answer: (
          <>
            <div>
              No. JavaScript rendering runs on Microlink’s managed browser
              fleet. Pass <code>prerender=true</code> and the page is rendered
              before conversion. Your Ruby process stays browser-free.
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
        question: 'How do I convert only the article body?',
        answer: (
          <>
            <div>
              Pass a CSS selector with <code>markdown.selector=article</code>{' '}
              and the extraction is scoped to that element: headers, footers,
              and sidebars are dropped before conversion, which keeps token
              counts down.
            </div>
            <div>
              See the{' '}
              <Link href='/docs/guides/content-conversion/url-to-markdown'>
                URL to Markdown guide
              </Link>{' '}
              for scoping strategies.
            </div>
          </>
        )
      },
      {
        question: 'Does it run on Heroku or serverless?',
        answer: (
          <>
            <div>
              Yes. Because there is no browser binary to ship, it works on
              Heroku, serverless functions, and containers alike, with no Chrome
              buildpack to fight.
            </div>
          </>
        )
      },
      freeKeyQuestion('converting'),
      {
        question: 'Can I get the response as markdown instead of JSON?',
        answer: (
          <>
            <div>
              Yes. Add <code>embed=markdown</code> and the API responds with{' '}
              <code>text/markdown</code> directly, handy for piping into files,
              queues, or prompts without parsing an envelope.
            </div>
          </>
        )
      }
    ]
  }
})
