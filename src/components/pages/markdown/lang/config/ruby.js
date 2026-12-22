import React from 'react'

import { markdownLanding } from '../landing'

export default markdownLanding({
  lang: 'ruby',
  replaces: {
    browser: 'a headless browser',
    search: 'No headless browser, no readability pipeline to maintain.',
    hero: 'No headless browser, no readability pipeline, no servers to maintain.'
  },
  client: 'Net::HTTP',
  dependencies: 'Ruby 3.0+, standard library only',
  keywords:
    'ruby url to markdown, url to markdown api, html to markdown ruby, llm ingestion ruby, rag pipeline web data, convert webpage to markdown rails',
  quickstart: {
    builtWith: 'Net::HTTP and JSON from the Ruby standard library',
    firstCall: 'A few lines with the standard library: no gem to add.',
    convert: {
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
    },
    scope: {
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
    },
    render: {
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
    },
    embed: {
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
  },
  embed: {
    readyTo: 'write into a file or a prompt',
    send: 'Pipe',
    handyFor: 'piping into files, queues, or prompts'
  },
  framework: {
    uses: 'A Rails controller, a Sinatra route, or a Sidekiq job',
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
    diy: 'Rolling your own means fetching HTML, running a readability extractor, converting to markdown, and wiring Selenium or Ferrum when a page needs JavaScript.',
    pipeline:
      'Fetch HTML, then chain a readability + markdown converter yourself',
    browser:
      'JavaScript-rendered pages need Selenium, Ferrum or Cuprite plus Chrome',
    memory: 'Each browser eats hundreds of MB of RAM; Puma workers stall',
    request:
      'One HTTP request: Net::HTTP from the standard library, no gem to add',
    runsOn: 'Runs anywhere: Heroku, Rails, serverless, containers, your laptop'
  },
  features: {
    summary:
      'one call, JSON back, and at home in anything from a Rake task to a Rails app',
    noBrowser: 'No headless browser to install or keep patched.',
    dependencies: {
      title: 'Standard Library Only',
      description:
        'Net::HTTP and JSON ship with Ruby, so the examples work with zero dependencies and nothing to compile.'
    },
    frameworks:
      'Drop it into Rails, Sinatra, or a Sidekiq job as a controller action, route, or worker in a few lines.'
  },
  faq: {
    browser: 'Do I need a headless browser?',
    install: {
      question: 'Do I need to install a gem?',
      answer: (
        <>
          <div>
            No. Net::HTTP and JSON are part of the Ruby standard library, so the
            examples work with zero dependencies. If you already use faraday or
            httparty, the same request translates directly.
          </div>
        </>
      )
    },
    hosting: {
      question: 'Does it run on Heroku or serverless?',
      answer: (
        <>
          <div>
            Yes. Because there is no browser binary to ship, it works on Heroku,
            serverless functions, and containers alike, with no Chrome buildpack
            to fight.
          </div>
        </>
      )
    }
  }
})
