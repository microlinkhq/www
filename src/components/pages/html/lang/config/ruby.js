import React from 'react'

import { htmlLanding } from '../landing'

export default htmlLanding({
  lang: 'ruby',
  client: 'Net::HTTP',
  dependencies: 'Ruby 3+, standard library only',
  keywords:
    'ruby html api, html api, get html from url ruby, render html api, scrape html ruby, website to html ruby',
  quickstart: {
    builtWith: 'Net::HTTP and JSON from the Ruby standard library',
    firstCall:
      'A few lines with the standard library: no gem to add, no Chromium download.',
    extract: {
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
    },
    scope: {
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
    },
    render: {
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
    },
    embed: {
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
  },
  framework: {
    uses: 'A Rails controller, a Sinatra endpoint, or a Sidekiq archiver',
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
    diy: 'Rolling your own means running Ferrum or Cuprite against your own Chromium, writing per-site wait logic, and fighting antibot walls.'
  },
  features: {
    summary:
      'one call, JSON back, and at home in anything from a script to a background job',
    dependencies: {
      title: 'Standard Library Only',
      description:
        'Net::HTTP and JSON ship with Ruby, so the examples work with zero gems and no browser to manage.'
    },
    frameworks:
      'Drop it into Rails, Sinatra, or a Sidekiq job as a controller action or a few-line worker.'
  },
  faq: {
    install: {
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
    }
  }
})
