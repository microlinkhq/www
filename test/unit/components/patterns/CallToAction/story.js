import React from 'react'
import { describe, expect, test } from 'vitest'
import {
  StoryCallToAction,
  captionOf,
  titleOf
} from '../../../../../src/components/patterns/CallToAction/story'
import { renderMarkup } from '../../../../utils/render-markup'

const CTA = {
  headlinePrefix: 'Ready to read',
  headlineAccent: 'Instagram posts as JSON',
  body: 'Author, date and caption from any public post. Get your free API key and scrape your first post today.',
  href: '/metadata',
  label: 'Scrape a post'
}

const render = props =>
  renderMarkup(
    <StoryCallToAction cta='use-cases-x:footer-cta' {...CTA} {...props} />,
    { url: '/use-cases/x' }
  )

describe('captionOf', () => {
  test('drops the sign-up sentence the button already says', () => {
    expect(captionOf(CTA.body)).toBe(
      'Author, date and caption from any public post.'
    )
  })

  test('drops a sign-up sentence that says free key without API', () => {
    const body =
      'Author, date and caption from any public post. Start on a free key today.'
    expect(captionOf(body)).toBe(
      'Author, date and caption from any public post.'
    )
  })

  test('keeps a sign-up sentence that opens the body', () => {
    const body =
      'Every team started on the free API key. Pick a paid plan when you need more volume.'
    expect(captionOf(body)).toBe(body)
  })
})

describe('titleOf', () => {
  test('joins the headline into a question', () => {
    expect(titleOf(CTA)).toBe('Ready to read Instagram posts as JSON?')
  })
})

describe('StoryCallToAction', () => {
  test('renders the standard card with the use case copy', () => {
    const markup = render()
    expect(markup).toContain('Ready to read Instagram posts as JSON?')
    expect(markup).not.toContain('Start building')
    expect(markup).toContain('Author, date and caption from any public post.')
    expect(markup).toContain('Get your free API key')
    expect(markup).toMatch(/cta=use-cases-x:footer-cta/)
    expect(markup).toMatch(/<a[^>]*href="\/metadata"[^>]*>Scrape a post<\/a>/)
  })

  test('renders no next step without a link', () => {
    expect(render({ href: undefined })).not.toContain('Other ways to start')
  })

  test('an action replaces the signup button and opens off site', () => {
    const markup = render({
      facts: [],
      action: {
        href: 'https://chromewebstore.google.com/detail/x',
        label: 'Add to Chrome',
        external: true
      }
    })
    expect(markup).toMatch(
      /<(a|button)\b[^>]*href="https:\/\/chromewebstore\.google\.com\/detail\/x"[^>]*target="_blank"[^>]*rel="noopener noreferrer"[^>]*>Add to Chrome<\/\1>/
    )
    expect(markup).not.toContain('Get your free API key')
    expect(markup).not.toContain('requests/day')
  })
})
