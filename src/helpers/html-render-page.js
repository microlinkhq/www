export const MAX_FIT_HEIGHT = 20000

export const MEASURE_CONTENT_HEIGHT = `() => {
  const clipBottom = node => {
    let limit = Infinity
    let parent = node.parentElement
    while (parent) {
      const style = getComputedStyle(parent)
      const overflow = style.overflow + ' ' + style.overflowY
      if (/hidden|scroll|auto|clip/.test(overflow)) {
        limit = Math.min(limit, parent.getBoundingClientRect().bottom + window.scrollY)
      }
      parent = parent.parentElement
    }
    return limit
  }
  const nodes = [document.body, ...document.body.querySelectorAll('*')]
    .filter(node => node.tagName !== 'SCRIPT' && node.tagName !== 'STYLE')
  const bottom = nodes.reduce((tallest, node) => {
    const rect = node.getBoundingClientRect()
    const margin = parseFloat(getComputedStyle(node).marginBottom) || 0
    const edge = rect.bottom + window.scrollY + margin
    return Math.max(tallest, Math.min(edge, clipBottom(node)))
  }, 0)
  return Math.min(${MAX_FIT_HEIGHT}, Math.max(1, Math.ceil(bottom) || 1))
}`

export const VARIABLE_PATTERN = /{{\s*([A-Za-z_][\w-]*)\s*}}/g

const RAW_TEXT_ELEMENTS = [
  'script',
  'style',
  'xmp',
  'iframe',
  'noembed',
  'noframes',
  'noscript',
  'plaintext'
]

const RAW_TEXT_NAMES = RAW_TEXT_ELEMENTS.join('|')

const ESCAPABLE_RAW_TEXT_NAMES = 'textarea|title'

const TAG_BODY = '(?:"[^"]*"|\'[^\']*\'|[^\'">])*>'

const COMMENT_SOURCE = '(<!--[\\s\\S]*?(?:-->|$))'

const RAW_TEXT_SOURCE = `(<(${RAW_TEXT_NAMES})(?=[\\s/>])${TAG_BODY})([\\s\\S]*?)(?=<\\/\\3\\s*>|$)`

const ESCAPABLE_RAW_TEXT_SOURCE = `<(${ESCAPABLE_RAW_TEXT_NAMES})(?=[\\s/>])${TAG_BODY}[\\s\\S]*?(?=<\\/\\5\\s*>|$)`

const TAG_SOURCE = `<[A-Za-z]${TAG_BODY}`

export const FILL_PATTERN = new RegExp(
  [
    COMMENT_SOURCE,
    RAW_TEXT_SOURCE,
    ESCAPABLE_RAW_TEXT_SOURCE,
    TAG_SOURCE,
    VARIABLE_PATTERN.source
  ].join('|'),
  'gi'
)

export const FILL_IN_PAGE = `([html, defaults]) => {
  const query = new URLSearchParams(location.search)
  const valueOf = name => query.has(name) ? query.get(name) : Object.hasOwn(defaults, name) ? defaults[name] : null
  const escapeHtml = value => value.replace(/[&<>"']/g, char => '&#' + char.charCodeAt(0) + ';')
  const asIs = value => value
  const fill = (text, encode) => text.replace(/${VARIABLE_PATTERN.source}/g, (placeholder, name) => {
    const value = valueOf(name)
    return value === null ? placeholder : encode(value)
  })
  return html.replace(/${FILL_PATTERN.source}/gi, (match, comment, rawTextTag, rawTextName, rawText) => {
    if (comment !== undefined) return fill(comment, asIs)
    if (rawTextTag !== undefined) return fill(rawTextTag, escapeHtml) + fill(rawText, asIs)
    return fill(match, escapeHtml)
  })
}`

export const PAYLOAD_PARAM = 'html.gz'

export const FIT_PARAM = 'html.fit'

const DECOMPRESS =
  "payload => new Response(new Blob([Uint8Array.from(atob(payload.replace(/-/g, '+').replace(/_/g, '/')), char => char.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('gzip'))).text()"

export const NETWORK_NOT_BLOCKED = 'network access is not blocked'

const REQUIRE_BLOCKED_NETWORK = `() => fetch('data:,').then(
  () => { throw new Error('${NETWORK_NOT_BLOCKED}') },
  () => undefined
)`

const WRITE_DOCUMENT = `html => {
  document.open()
  document.write(html)
  document.close()
}`

const LOAD_EAGERLY = `() => {
  for (const image of document.images) image.loading = 'eager'
}`

const PIN_TO_CONTENT = `() => {
  const pin = () => document.documentElement.style.setProperty('height', (${MEASURE_CONTENT_HEIGHT})() + 'px', 'important')
  pin()
  new ResizeObserver(pin).observe(document.body)
  document.addEventListener('load', pin, true)
  document.fonts.addEventListener('loadingdone', pin)
}`

export const RENDER_FAILED_IN_PAGE = 'The HTML could not be rendered: '

const SHOW_FAILURE = `error => {
  document.documentElement.textContent = '${RENDER_FAILED_IN_PAGE}' + error.message
}`

export const RENDER_SCRIPT = `(() => {
  const query = new URLSearchParams(location.search)
  const fit = query.get('${FIT_PARAM}') === '1'
  return (${REQUIRE_BLOCKED_NETWORK})()
    .then(() => (${DECOMPRESS})(query.get('${PAYLOAD_PARAM}') || ''))
    .then(text => (${FILL_IN_PAGE})(JSON.parse(text)))
    .then(${WRITE_DOCUMENT})
    .then(${LOAD_EAGERLY})
    .then(() => fit && (${PIN_TO_CONTENT})())
    .catch(${SHOW_FAILURE})
})()`

export const RENDER_PAGE_CSP = [
  "default-src * data: blob: 'unsafe-inline' 'unsafe-eval'",
  "connect-src 'none'",
  "worker-src 'none'",
  "form-action 'none'",
  'sandbox allow-scripts'
].join('; ')

export const RENDER_PAGE_HTML = `<!doctype html>
<meta charset="utf-8">
<meta name="robots" content="noindex">
<title>Microlink HTML render</title>
<script>
${RENDER_SCRIPT}
</script>
`
