import { PRODUCTS } from 'components/pages/home/catalog'

const SHARE_QUERY_KEY = 'q'
const SHARE_PRODUCT_KEY = 'product'

export const readSharedState = () => {
  if (typeof window === 'undefined') return null
  const params = new URLSearchParams(window.location.search)
  const q = params.get(SHARE_QUERY_KEY)
  if (!q || !q.trim()) return null
  const product = params.get(SHARE_PRODUCT_KEY)
  const key = product === 'logo' ? 'brand' : product
  return { q, product: Object.hasOwn(PRODUCTS, key) ? key : null }
}

export const writeSharedState = (text, vertical) => {
  if (typeof window === 'undefined') return
  const params = new URLSearchParams(window.location.search)
  params.set(SHARE_QUERY_KEY, text)
  if (vertical) params.set(SHARE_PRODUCT_KEY, vertical)
  else params.delete(SHARE_PRODUCT_KEY)
  const { pathname, hash } = window.location
  window.history.replaceState(
    window.history.state,
    '',
    `${pathname}?${params.toString()}${hash}`
  )
}
