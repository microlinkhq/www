import { formatNumber } from 'helpers/format-number'
import { DEFAULT_PLAN, pricePerThousand } from 'helpers/pro-plans'

export const LINK_PREVIEW_HREF = '/link-preview'
export const LINK_PREVIEW_LABEL = 'Explore the Link Preview API'

export const MICROLINK_PRICE = DEFAULT_PLAN.monthlyPrice.USD
export const MICROLINK_VOLUME = formatNumber(DEFAULT_PLAN.reqsPerMonthTotal)
export const MICROLINK_PRICE_PER_1000 = pricePerThousand(DEFAULT_PLAN, 'USD')

export const perThousand = (price, volume) =>
  ((price / volume) * 1000).toFixed(2)

export const MICROLINK_FIELDS =
  'title, description, image, logo, author, publisher, date, language and\u00a0URL'

export const MICROLINK_FIELD_ROWS = {
  normalized: {
    feature: 'Normalized title, description and\u00a0image',
    href: '/docs/api/parameters/meta',
    microlink: true
  },
  logo: {
    feature: 'Logo or\u00a0favicon',
    href: '/docs/api/parameters/meta',
    note: 'Microlink returns a logo for every URL it can find one for, falling back to the site icon, with its URL, type and\u00a0size.',
    microlink: true
  },
  oembed: {
    feature: 'oEmbed\u00a0iframe',
    href: '/docs/api/parameters/iframe',
    note: 'iframe=true adds the provider’s embed HTML for any URL that implements\u00a0oEmbed.',
    microlink: true
  },
  twitter: {
    feature: 'Twitter Card\u00a0tags',
    note: 'Microlink reads twitter:* tags, with Open Graph and JSON\u2011LD, to fill the normalized fields when a page leaves one\u00a0out.',
    microlink: true
  },
  palette: {
    feature: 'Color\u00a0palette',
    href: '/docs/api/parameters/palette',
    note: 'palette=true adds the dominant colors of the image and logo, plus a background and text color with good\u00a0contrast.',
    microlink: 'palette=true'
  },
  javascript: {
    feature: 'JavaScript\u00a0rendering',
    href: '/docs/api/parameters/prerender',
    note: 'prerender defaults to auto: pages that need JavaScript load in a headless browser, the rest with a plain HTTP request. prerender=true forces the\u00a0browser.',
    microlink: 'prerender'
  },
  screenshot: {
    feature: 'Screenshot in the same\u00a0request',
    href: '/docs/api/parameters/screenshot',
    note: 'screenshot=true returns the metadata and a hosted screenshot URL from one request, billed\u00a0once.',
    microlink: true
  }
}
