import React from 'react'

import { metadataLanding } from '../landing'

export default metadataLanding({
  lang: 'ruby',
  client: 'Net::HTTP',
  dependencies: 'Ruby 3.0+, standard library only',
  keywords:
    'ruby metadata api, website metadata api, url metadata ruby, open graph parser ruby, link preview api, url preview rails',
  quickstart: {
    builtWith: 'Net::HTTP and JSON from the Ruby standard library',
    firstCall: 'A few lines with the standard library, no gem to add.',
    extract: {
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
    },
    fields: {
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
  prerender: true,          # render JS in a real browser first
  waitForSelector: 'h1'     # wait until the content exists
)

data = JSON.parse(Net::HTTP.get(uri))['data']

puts data['title']`
    },
    linkPreview: {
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
  },
  framework: {
    uses: 'A Rails controller, a Sinatra route, or a Sidekiq job',
    purpose: 'link previews and enrichment',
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
    diy: 'Rolling your own means fetching HTML, parsing Open Graph and Twitter Cards with Nokogiri, merging JSON-LD and oEmbed, and wiring Selenium or Ferrum for JavaScript-injected tags.',
    request:
      'One HTTP request: Net::HTTP from the standard library, no gem to add'
  },
  features: {
    summary:
      'one call, JSON back, and at home in anything from a Rake task to a Rails app',
    dependencies: {
      title: 'Standard Library Only',
      description:
        'Net::HTTP and JSON ship with Ruby, so the examples work with zero dependencies and nothing to compile.'
    },
    frameworks:
      'Drop it into Rails, Sinatra, or a Sidekiq job as a controller action, route, or worker in a few lines.'
  },
  faq: {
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
    }
  }
})
