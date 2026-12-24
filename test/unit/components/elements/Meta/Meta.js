import React from 'react'
import { StyleSheetManager } from 'styled-components'
import { describe, expect, test, vi } from 'vitest'

import Meta from '../../../../../src/components/elements/Meta/Meta'
import { withPageDates } from '../../../../../src/components/elements/Meta/page-dates'
import { renderMarkup } from '../../../../utils/render-markup'

let site

vi.mock('components/hook/use-site-meta', () => ({
  useSiteMetadata: () => site
}))

test('a page never announces a video, since no page has one', () => {
  const video = 'https://cdn.example/video.mp4'
  site = { siteUrl: 'https://microlink.io', name: 'Microlink', video }
  const html = renderMarkup(<Meta title='Title' video={video} />)
  expect(html).toContain('<meta property="og:title"')
  expect(html).not.toMatch(/player:stream|og:video/)
})

describe('the dates of a page', () => {
  const PUBLISHED = '2020-01-02T00:00:00.000Z'
  const MODIFIED = '2026-03-04T00:00:00.000Z'
  const OWN = '2021-05-06T00:00:00.000Z'

  const Head = props => <Meta title='Title' schemaType='Article' {...props} />

  const wrappedByAnotherPlugin = element => (
    <StyleSheetManager>{element}</StyleSheetManager>
  )

  const renderHead = ({ dates, ...props }) => {
    site = { siteUrl: 'https://microlink.io', name: 'Microlink' }
    const head = <Head pageContext={{ dates }} {...props} />
    return renderMarkup(
      withPageDates({ element: wrappedByAnotherPlugin(head) })
    )
  }

  const datesIn = html => ({
    published: html.match(/article:published_time" content="([^"]*)/)?.[1],
    modified: html.match(/article:modified_time" content="([^"]*)/)?.[1],
    datePublished: html.match(/datePublished&quot;:&quot;([^&]*)/)?.[1],
    dateModified: html.match(/dateModified&quot;:&quot;([^&]*)/)?.[1]
  })

  const reported = (published, modified) => ({
    published,
    modified,
    datePublished: published,
    dateModified: modified
  })

  test('come from its page context', () => {
    const dates = { publishedDate: PUBLISHED, modifiedDate: MODIFIED }
    expect(datesIn(renderHead({ dates }))).toEqual(
      reported(PUBLISHED, MODIFIED)
    )
  })

  test('give way to the ones it states itself', () => {
    const dates = { publishedDate: PUBLISHED, modifiedDate: MODIFIED }
    expect(datesIn(renderHead({ dates, publishedDate: OWN }))).toEqual(
      reported(OWN, MODIFIED)
    )
    expect(datesIn(renderHead({ dates, modifiedDate: OWN }))).toEqual(
      reported(PUBLISHED, OWN)
    )
  })

  test('fall back to the last change without a first one', () => {
    expect(datesIn(renderHead({ dates: { modifiedDate: MODIFIED } }))).toEqual(
      reported(MODIFIED, MODIFIED)
    )
  })

  test('are left out when its context has none', () => {
    expect(datesIn(renderHead({}))).toEqual({})
  })
})
