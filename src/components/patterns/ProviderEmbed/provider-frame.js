import { decodeEntities } from 'helpers/decode-entities'

const SINGLE_FRAME =
  /^\s*(?:<div(?![^\s/>])([^<>]*)>\s*)?<iframe(?![^\s/>])([^<>]*)>\s*<\/iframe>\s*(<\/div>)?\s*$/i

const ATTRIBUTE = /([^\s"'=/]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"']+)))?/g

const IMPORTANT = /\s*!important\s*$/i

const DOCUMENT_ONLY_ATTRIBUTES = ['credentialless', 'csp', 'srcdoc']

const SILENT_REFERRER_POLICIES = ['no-referrer', 'same-origin']

export const DEFAULT_REFERRER_POLICY = 'strict-origin-when-cross-origin'

const FRAME_FEATURES = [
  'accelerometer',
  'autoplay',
  'clipboard-write',
  'encrypted-media',
  'fullscreen',
  'gyroscope',
  'picture-in-picture',
  'web-share'
]

const LAYOUT_PROPERTIES = [
  'aspect-ratio',
  'border',
  'border-radius',
  'bottom',
  'display',
  'height',
  'left',
  'margin',
  'margin-bottom',
  'margin-left',
  'margin-right',
  'margin-top',
  'max-height',
  'max-width',
  'min-height',
  'min-width',
  'overflow',
  'padding',
  'padding-bottom',
  'padding-left',
  'padding-right',
  'padding-top',
  'position',
  'right',
  'top',
  'width'
]

export const FRAME_TITLE = 'Provider embed'

export const FRAME_ALLOW = FRAME_FEATURES.join('; ')

export const EMBED_BOX_STYLE = {
  position: 'relative',
  width: '100%',
  contain: 'layout paint'
}

export const EMBED_FRAME_STYLE = {
  display: 'block',
  maxWidth: '100%',
  marginInline: 'auto'
}

export const attributesOf = source => {
  const pairs = Array.from(
    source.matchAll(ATTRIBUTE),
    ([, name, ...values]) => [
      name.toLowerCase(),
      decodeEntities(values.find(value => value !== undefined) ?? '')
    ]
  )
  return Object.fromEntries(pairs.reverse())
}

const camelCase = property =>
  property.replace(/-(\w)/g, (_, letter) => letter.toUpperCase())

const layoutStyle = (css = '') =>
  Object.fromEntries(
    css
      .split(';')
      .map(declaration => {
        const [property, ...value] = declaration.split(':')
        return [
          property.trim().toLowerCase(),
          value.join(':').replace(IMPORTANT, '').trim()
        ]
      })
      .filter(
        ([property, value]) => value && LAYOUT_PROPERTIES.includes(property)
      )
      .map(([property, value]) => [camelCase(property), value])
  )

const allowedFeatures = (allow = '') =>
  allow
    .split(';')
    .map(feature => feature.trim())
    .filter(feature => FRAME_FEATURES.includes(feature.split(/\s/)[0]))
    .join('; ')

const referrerPolicyOf = (policy = '') =>
  SILENT_REFERRER_POLICIES.includes(policy.toLowerCase())
    ? policy.toLowerCase()
    : DEFAULT_REFERRER_POLICY

const httpsUrl = (src = '') => {
  try {
    const url = new URL(src.trim().replace(/^\/\//, 'https://'))
    return url.protocol === 'https:' ? url.href : undefined
  } catch {
    return undefined
  }
}

export const parseProviderFrame = html => {
  const match = SINGLE_FRAME.exec(html)
  if (!match) return null
  const [, wrapper, frame, wrapperEnd] = match
  if ((wrapper === undefined) !== (wrapperEnd === undefined)) return null

  const attributes = attributesOf(frame)
  const src = httpsUrl(attributes.src)
  const needsDocument = DOCUMENT_ONLY_ATTRIBUTES.some(
    name => name in attributes
  )
  if (!src || needsDocument) return null

  return {
    wrapperStyle:
      wrapper === undefined
        ? undefined
        : layoutStyle(attributesOf(wrapper).style),
    frame: {
      src,
      title: attributes.title || FRAME_TITLE,
      width: attributes.width,
      height: attributes.height,
      scrolling: attributes.scrolling,
      sandbox: attributes.sandbox,
      referrerPolicy: referrerPolicyOf(attributes.referrerpolicy),
      allow: allowedFeatures(attributes.allow) || undefined,
      allowFullScreen: 'allowfullscreen' in attributes,
      style: { border: 0, ...layoutStyle(attributes.style) }
    }
  }
}
