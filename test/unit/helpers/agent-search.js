import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, test } from 'vitest'
import { parse } from 'yaml'

import Html from '../../../src/html.js'
import { withAgentFrontMatter } from '../../../src/helpers/agent-search.js'

const ENDPOINT = 'https://microlink.io/.well-known/search?q={query}'

const metaTags = html =>
  Object.fromEntries(
    [...html.matchAll(/<meta name="agent:(\w+)" content="([^"]*)"/g)].map(
      ([, key, value]) => [key, value]
    )
  )

describe('search for agents advertisement', () => {
  const tags = metaTags(renderToStaticMarkup(<Html body='' />))

  test('every HTML page carries the four agent tags', () => {
    expect(Object.keys(tags).sort()).toEqual([
      'documentation',
      'endpoint',
      'instructions',
      'method'
    ])
    expect(tags.endpoint).toBe(ENDPOINT)
    expect(tags.method).toBe('GET')
  })

  test('markdown pages open with the same entries as front matter', () => {
    const page = withAgentFrontMatter('# Pricing\n\nPlans.\n')
    const [, frontMatter, body] = page.match(
      /^---\n([\s\S]+?)\n---\n\n([\s\S]*)$/
    )
    expect(parse(frontMatter)).toEqual({ agent: tags })
    expect(body).toBe('# Pricing\n\nPlans.\n')
  })
})
