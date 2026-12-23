import { describe, expect, it, vi } from 'vitest'

import { Head as Facebook } from '../../../../../src/pages/tools/embed-url/facebook'
import { Head as Figma } from '../../../../../src/pages/tools/embed-url/figma'
import { Head as Instagram } from '../../../../../src/pages/tools/embed-url/instagram'
import { Head as TikTok } from '../../../../../src/pages/tools/embed-url/tiktok'
import { Head as Twitter } from '../../../../../src/pages/tools/embed-url/twitter-or-x'
import { Head as YouTube } from '../../../../../src/pages/tools/embed-url/youtube'

vi.mock('styles/main.scss', () => ({}))
vi.mock('helpers/free-tier', async importOriginal => ({
  ...(await importOriginal()),
  KEYLESS_REQUESTS_PER_DAY: 'KEYLESS'
}))

const metaProps = Head => JSON.parse(JSON.stringify(Head().props))

describe('head of the provider pages with their own social card', () => {
  it.each([
    ['facebook', Facebook],
    ['figma', Figma],
    ['instagram', Instagram],
    ['tiktok', TikTok],
    ['twitter-or-x', Twitter],
    ['youtube', YouTube]
  ])('keeps the title, description and JSON-LD of %s', (_, Head) => {
    expect(metaProps(Head)).toMatchSnapshot()
  })
})
