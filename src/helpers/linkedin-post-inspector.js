import prependHttp from 'prepend-http'
import microlink from './microlink'
import { hasDomainLikeHostname } from './url-input'

export const MIN_IMAGE = { width: 1200, height: 627 }
export const THUMBNAIL_MAX_WIDTH = 401
export const RECOMMENDED_RATIO = 1.91
export const RATIO_TOLERANCE = 0.1
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024

export const STATUS_OK = 'ok'
export const STATUS_WARNING = 'warning'
export const STATUS_ERROR = 'error'

export const OG_TAGS = [
  { tag: 'og:title', key: 'ogTitle', placeholder: 'Your page title' },
  {
    tag: 'og:description',
    key: 'ogDescription',
    placeholder: 'A clear description of the page.'
  },
  { tag: 'og:image', key: 'ogImage', placeholder: '/og-image.png' },
  { tag: 'og:url', key: 'ogUrl', placeholder: 'https://example.com/page' }
]

const ogRule = (tag, type) => ({
  selector: `meta[property="${tag}"]`,
  attr: 'content',
  ...(type && { type })
})

export const REQUEST_OPTIONS = {
  meta: true,
  force: true,
  data: {
    ...Object.fromEntries(
      OG_TAGS.map(({ tag, key }) => [
        key,
        ogRule(tag, key === 'ogImage' ? 'image' : undefined)
      ])
    ),
    ogImageContent: ogRule('og:image')
  }
}

export const normalizeLink = input => {
  const trimmed = String(input ?? '').trim()
  if (!trimmed) return null
  const url = prependHttp(trimmed)
  return hasDomainLikeHostname(url) ? url : null
}

const apiRequest = (url, options) => microlink.request(url, options)

export const inspectLink = async (url, { request = apiRequest } = {}) => {
  const { data } = await request(url, REQUEST_OPTIONS)
  return data
}

const tagValue = (data, key) => {
  const value = data?.[key]
  if (value && typeof value === 'object') return value.url || null
  return typeof value === 'string' && value.trim() ? value.trim() : null
}

const imageFindings = image => {
  if (!image?.width || !image?.height) {
    return [
      {
        status: STATUS_WARNING,
        text: 'Microlink could not download the image to measure it. Check that the URL is public and returns an image.'
      }
    ]
  }

  const { width, height, size } = image
  const findings = []

  if (width < THUMBNAIL_MAX_WIDTH) {
    findings.push({
      status: STATUS_WARNING,
      text: `${width} px wide. LinkedIn shows images under ${THUMBNAIL_MAX_WIDTH} px wide as a small thumbnail.`
    })
  } else if (width < MIN_IMAGE.width || height < MIN_IMAGE.height) {
    findings.push({
      status: STATUS_WARNING,
      text: `${width} × ${height} px is under the ${MIN_IMAGE.width} × ${MIN_IMAGE.height} px minimum LinkedIn asks for.`
    })
  }

  const ratio = width / height
  if (
    Math.abs(ratio - RECOMMENDED_RATIO) / RECOMMENDED_RATIO >
    RATIO_TOLERANCE
  ) {
    findings.push({
      status: STATUS_WARNING,
      text: `The ratio is ${ratio.toFixed(
        2
      )}:1. LinkedIn recommends ${RECOMMENDED_RATIO}:1.`
    })
  }

  if (size > MAX_IMAGE_BYTES) {
    findings.push({
      status: STATUS_ERROR,
      text: `${image.size_pretty} is over the 5 MB maximum.`
    })
  }

  return findings
}

const UNREADABLE_IMAGE = {
  status: STATUS_ERROR,
  text: 'The tag is there, but its URL does not return an image. Check that the file exists and is public.'
}

const tagValueOf = (data, key) =>
  tagValue(data, key) ||
  (key === 'ogImage' ? tagValue(data, 'ogImageContent') : null)

const findingsOf = (data, key) => {
  if (key !== 'ogImage') return []
  return data.ogImage ? imageFindings(data.ogImage) : [UNREADABLE_IMAGE]
}

const worst = findings => {
  if (findings.some(({ status }) => status === STATUS_ERROR)) {
    return STATUS_ERROR
  }
  return findings.length ? STATUS_WARNING : STATUS_OK
}

export const checkTags = data =>
  OG_TAGS.map(({ tag, key }) => {
    const value = tagValueOf(data, key)
    if (!value) {
      return {
        tag,
        value: null,
        status: STATUS_ERROR,
        findings: [
          {
            status: STATUS_ERROR,
            text: `Missing. LinkedIn lists ${tag} among the tags that must exist.`
          }
        ]
      }
    }
    const findings = findingsOf(data, key)
    return { tag, value, status: worst(findings), findings }
  })

export const countIssues = checks =>
  checks.filter(({ status }) => status !== STATUS_OK).length

const escapeAttribute = value =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')

const originOf = url => {
  try {
    return new URL(url).origin
  } catch {
    return ''
  }
}

const suggestion = (data, key, placeholder) => {
  if (key === 'ogTitle') return data?.title || placeholder
  if (key === 'ogDescription') return data?.description || placeholder
  if (key === 'ogUrl') return data?.url || placeholder
  return `${originOf(data?.url)}${placeholder}`
}

export const fixSnippet = (data, checks) =>
  OG_TAGS.filter(({ tag }) =>
    checks.some(check => check.tag === tag && check.value === null)
  )
    .map(
      ({ tag, key, placeholder }) =>
        `<meta property="${tag}" content="${escapeAttribute(
          suggestion(data, key, placeholder)
        )}" />`
    )
    .join('\n')
