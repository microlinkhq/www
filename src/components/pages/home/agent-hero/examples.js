import { demoPick, isDemoSite } from 'components/pages/home/hero/constants'
import { PROVIDERS } from 'components/pages/home/hero/providers'
import { PRODUCTS, VERTICAL_ORDER } from 'data/products'

const LIVE_ONLY = ['lighthouse']
const ATTRACT_DEMOS = ['screenshot', 'pdf', 'animated']

export const AGENT_CYCLE = ATTRACT_DEMOS.map(key => demoPick(key).prompt)

export const PROVIDER_EXAMPLES = PROVIDERS.map(provider => ({
  ...provider,
  vertical: demoPick(provider.demo).vertical
}))

export const PRODUCT_EXAMPLES = VERTICAL_ORDER.map(vertical => ({
  key: vertical,
  demo: LIVE_ONLY.includes(vertical) ? null : vertical,
  vertical,
  label: PRODUCTS[vertical].label
}))

export const activeProvider = D =>
  PROVIDER_EXAMPLES.find(
    ({ demo, vertical }) =>
      vertical === D.vertical && isDemoSite(demo, D.fullUrl)
  )

export const activeExample = D => {
  const provider = activeProvider(D)
  return provider ? provider.key : D.vertical
}
