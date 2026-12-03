import { describe, expect, it, vi } from 'vitest'

import { providerHead } from '../../../../src/components/pages/embed-url/ProviderSubtool'

vi.mock('styles/main.scss', () => ({}))

const META_TITLE = 'hearthis.at Embed Code Generator: Embed DJ Sets & Tracks'

const head = props =>
  providerHead({
    slug: 'hearthis',
    metaTitle: META_TITLE,
    metaDescription: 'A player for DJ sets.',
    keywords: [],
    faq: [],
    ...props
  })

const applicationName = props => head(props).props.structured[0].name

const breadcrumbName = props =>
  head(props).props.structured[2].itemListElement[3].name

describe('providerHead', () => {
  it('names the application with the text before the colon', () => {
    expect(applicationName({ name: 'hearthis.at' })).toBe(
      'hearthis.at Embed Code Generator'
    )
  })

  it('uses the provider name in the breadcrumb', () => {
    expect(breadcrumbName({ name: 'hearthis.at' })).toBe('hearthis.at')
  })

  it('uses the text before the colon when the provider name is omitted', () => {
    expect(breadcrumbName({})).toBe('hearthis.at Embed Code Generator')
  })
})
