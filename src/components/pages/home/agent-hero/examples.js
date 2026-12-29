import heroDemoRequests from 'components/pages/home/hero-demo-requests'
import {
  DEFAULT_URLS,
  PROMPTS,
  demoPick,
  isDemoSite
} from 'components/pages/home/hero/constants'
import { PROVIDERS } from 'components/pages/home/hero/providers'
import { PRODUCTS, VERTICAL_ORDER } from 'data/products'

const { SNAPSHOT_DEMOS, shortUrl } = heroDemoRequests
const ATTRACT_DEMOS = ['screenshot', 'pdf', 'animated']

export const AGENT_CYCLE = ATTRACT_DEMOS.map(key => demoPick(key).prompt)

export const PROVIDER_EXAMPLES = PROVIDERS.map(provider => {
  const { prompt, vertical } = demoPick(provider.demo)
  return {
    ...provider,
    provider: provider.key,
    prompt,
    vertical
  }
})

export const PRODUCT_EXAMPLES = VERTICAL_ORDER.map(vertical => {
  const demo = Object.hasOwn(SNAPSHOT_DEMOS, vertical) ? vertical : null
  const prompt = demo
    ? demoPick(demo).prompt
    : `${PROMPTS[vertical]} of ${shortUrl(DEFAULT_URLS[vertical])}`
  return {
    key: vertical,
    demo,
    provider: null,
    prompt,
    vertical,
    label: PRODUCTS[vertical].label
  }
})

export const activeProvider = D =>
  PROVIDER_EXAMPLES.find(
    ({ demo, vertical }) =>
      vertical === D.vertical && isDemoSite(demo, D.fullUrl)
  )

export const activeExample = (D, selected = null) => {
  if (selected) return selected
  const provider = activeProvider(D)
  return provider ? provider.key : D.vertical
}
