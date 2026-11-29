import { brandTint, dominantColor } from 'helpers/brand-color'
import { UNAVATAR_TOKEN } from 'helpers/unavatar'
import { getHostname } from 'helpers/url-input'
import { useEffect, useState } from 'react'

const UNAVATAR_TOKEN_HOSTNAME = 'microlink.io'
const TYPING_SETTLE_MS = 500
const SAMPLE_SIZE = 32
const PUBLIC_HOSTNAME =
  /^(?:[a-z0-9_]+(?:-+[a-z0-9_]+)*\.)+(?!\d+$)[a-z0-9][a-z0-9-]*[a-z0-9]$/
const AUTHORITY = /^https?:\/\/([^/?#]*)/iu
const HOST_PUNCTUATION = /[^\p{ASCII}\p{L}\p{M}\p{N}]/u
const PRIVATE_SUFFIX =
  /\.(arpa|corp|example|home|internal|intra|intranet|invalid|lan|local|localdomain|localhost|onion|private|svc|test)$/
const NO_BRAND = { hostname: '', brand: null }

const brandLoads = new Map()

const decodedAuthority = url => {
  const match = AUTHORITY.exec(url)
  if (!match) return ''
  try {
    return decodeURIComponent(match[1])
  } catch {
    return match[1]
  }
}

export const getBrandHostname = url => {
  if (HOST_PUNCTUATION.test(decodedAuthority(url))) return ''
  const hostname = getHostname(url).replace(/\.$/, '')
  return PUBLIC_HOSTNAME.test(hostname) && !PRIVATE_SUFFIX.test(hostname)
    ? hostname
    : ''
}

const brandIconUrl = hostname => {
  const params = new URLSearchParams({ fallback: 'false' })
  if (window.location.hostname === UNAVATAR_TOKEN_HOSTNAME) {
    params.set('token', UNAVATAR_TOKEN)
  }
  return `https://unavatar.io/domain/${encodeURIComponent(hostname)}?${params}`
}

const loadImage = src =>
  new Promise((resolve, reject) => {
    const image = new window.Image()
    image.crossOrigin = 'anonymous'
    image.onload = () => resolve(image)
    image.onerror = reject
    image.src = src
  })

const sampleColor = image => {
  try {
    const canvas = document.createElement('canvas')
    canvas.width = SAMPLE_SIZE
    canvas.height = SAMPLE_SIZE
    const context = canvas.getContext('2d', { willReadFrequently: true })
    context.drawImage(image, 0, 0, SAMPLE_SIZE, SAMPLE_SIZE)
    return dominantColor(
      context.getImageData(0, 0, SAMPLE_SIZE, SAMPLE_SIZE).data
    )
  } catch {
    return null
  }
}

const fetchBrand = async hostname => {
  const icon = brandIconUrl(hostname)
  const image = await loadImage(icon)
  return { icon, tint: brandTint(sampleColor(image)) }
}

export const loadBrand = hostname => {
  let load = brandLoads.get(hostname)
  if (!load) {
    load = fetchBrand(hostname).catch(() => null)
    brandLoads.set(hostname, load)
  }
  return load
}

export const useDomainBrand = hostname => {
  const [loaded, setLoaded] = useState(NO_BRAND)

  useEffect(() => {
    if (!hostname) return undefined
    let cancelled = false
    const timer = setTimeout(
      async () => {
        const brand = await loadBrand(hostname)
        if (!cancelled) setLoaded({ hostname, brand })
      },
      brandLoads.has(hostname) ? 0 : TYPING_SETTLE_MS
    )
    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [hostname])

  return loaded.hostname === hostname ? loaded.brand : null
}
