import {
  MAPS_EXAMPLE,
  PRODUCTS,
  SEARCH_EXAMPLE
} from 'components/pages/home/catalog'
import {
  AGENT_TASK,
  agentPromptFor,
  agentUrlPrompt
} from 'helpers/agent-prompt'
import heroDemoRequests from 'components/pages/home/hero-demo-requests'
import { colors } from 'theme'
import { rgba } from 'polished'

const {
  AMAZON_PRODUCT_RULES,
  FN_SNIPPET,
  REQUEST_OPTS,
  SITEMAP_RULES,
  SNAPSHOT_DEMOS,
  demoKey,
  shortUrl,
  canonicalDemoUrl
} = heroDemoRequests

const phrasedDemo = (vertical, fullUrl) =>
  Object.values(SNAPSHOT_DEMOS).find(
    demo => demo.vertical === vertical && demo.url === fullUrl && demo.phrase
  )

const agentPrompt = ({ vertical, fullUrl }) => {
  if (vertical === 'search') {
    const { surface, example } = searchDemoByUrl(fullUrl)
    return agentPromptFor(
      `search ${surface} for "${example.query}" and return the structured results`
    )
  }
  const demo = phrasedDemo(vertical, fullUrl)
  if (demo) {
    return agentPromptFor(
      `${demo.phrase} of ${fullUrl} and return the structured result`
    )
  }
  return agentUrlPrompt(vertical, fullUrl)
}

const INSTALL_COMMENT = '// npm install microlink.io'

const CODE_TAB = {
  screenshot: {
    binding: 'screenshot',
    method: 'screenshot',
    log: 'screenshot.url',
    comment: 'hosted screenshot URL'
  },
  animated: {
    binding: 'animated',
    method: 'screenshot',
    opts: { animated: true },
    log: 'animated.url',
    comment: 'hosted animation URL'
  },
  embed: {
    binding: 'embed',
    method: 'embed',
    log: 'embed.html',
    comment: 'embeddable iframe markup'
  },
  markdown: {
    binding: 'markdown',
    method: 'markdown',
    opts: { toc: false },
    log: 'markdown',
    comment: 'page content as Markdown'
  },
  html: {
    binding: 'html',
    method: 'html',
    log: 'html',
    comment: 'rendered HTML string'
  },
  text: {
    binding: 'text',
    method: 'text',
    log: 'text',
    comment: 'readable text string'
  },
  metadata: {
    binding: 'metadata',
    method: 'metadata',
    log: 'metadata.title',
    comment: 'normalized page metadata'
  },
  lighthouse: {
    binding: 'report',
    method: 'lighthouse',
    log: 'report.categories',
    comment: 'full Lighthouse report'
  },
  technologies: {
    binding: 'technologies',
    method: 'technologies',
    log: 'technologies',
    comment: "[{ name: 'Vercel', … }]"
  },
  extract: {
    binding: 'product',
    method: 'extract',
    opts: AMAZON_PRODUCT_RULES,
    log: 'product.price',
    comment: '{ title, price, currency, rating, reviews, image }'
  },
  sitemap: {
    binding: 'sitemap',
    method: 'extract',
    opts: SITEMAP_RULES,
    log: 'sitemap.urls.length',
    comment: '[{ loc, lastmod }, …]'
  },
  function: {
    binding: '{ value }',
    method: 'function',
    code: FN_SNIPPET,
    log: 'value',
    comment: 'every link on the page'
  },
  search: {
    binding: 'page',
    method: 'search',
    query: true,
    log: 'page.results',
    comment: '[{ title, url, description }, …]'
  },
  pdf: {
    binding: 'pdf',
    method: 'pdf',
    log: 'pdf.url',
    comment: 'hosted PDF URL'
  },
  logo: {
    binding: 'logo',
    method: 'logo',
    opts: { palette: true },
    log: 'logo.url',
    comment: 'the brand logo URL'
  },
  brand: {
    binding: '{ brand }',
    method: 'metadata',
    opts: { brand: true, meta: false },
    log: 'brand.colors',
    comment: '{ primary, background, text, palette, … }'
  },
  video: {
    binding: 'video',
    method: 'video',
    log: 'video.url',
    comment: 'direct video file URL'
  },
  audio: {
    binding: 'audio',
    method: 'audio',
    log: 'audio.url',
    comment: 'direct audio file URL'
  }
}

CODE_TAB.preview = CODE_TAB.metadata

const PROMPTS = {
  screenshot: 'take screenshot',
  animated: 'record animated screenshot',
  preview: 'generate link preview',
  embed: 'build embed',
  markdown: 'get markdown',
  html: 'get HTML',
  text: 'extract text',
  metadata: 'extract metadata',
  lighthouse: 'run lighthouse audit',
  technologies: 'detect technologies',
  extract: 'extract product data',
  sitemap: 'get the sitemap',
  function: 'run function',
  search: 'search the web',
  pdf: 'generate PDF',
  logo: 'fetch logo',
  brand: 'get brand',
  video: 'extract video',
  audio: 'extract audio'
}

const PARSE_RULES = [
  ['sitemap', /sitemap|every url|all (the )?urls|list (the )?pages/],
  ['animated', /\banimated\b|animation|screen ?cast|\bgif\b|\brecord\b/],
  [
    'screenshot',
    /screenshot|screen ?shot|capture|snap|take a (pic|photo|picture|shot)|image of|how .* looks?/
  ],
  ['pdf', /\bpdf\b|print|printable|to a doc|as a doc/],
  ['logo', /\blogo\b|favicon|\bicon of\b/],
  [
    'brand',
    /\bbrand\b|design ?system|colou?r palette|\bfonts?\b|typography|style ?guide/
  ],
  [
    'lighthouse',
    /lighthouse|performance|page ?speed|web ?vitals|\binsights?\b|audit|core web/
  ],
  [
    'technologies',
    /technolog|tech ?stack|built ?with|wappalyzer|frameworks? used|stack of/
  ],
  ['html', /\bhtml\b|raw html|page source|source code|markup/],
  [
    'function',
    /\bfunction\b|run (a |some )?(code|js|script)|custom (js|code|script)|evaluate|execute|\$\$?eval/
  ],
  [
    'extract',
    /product data|\bprices?\b|\bamazon\b|structured (data|json)|css selectors?/
  ],
  ['video', /\bvideo\b|\bmp4\b|extract video|video from/],
  ['audio', /\baudio\b|\bmp3\b|\bsound\b|podcast/],
  [
    'text',
    /plain ?text|readable text|extract (the )?text|just the text|\btext of\b|\btext from\b/
  ],
  [
    'metadata',
    /metadata|meta ?data|\bmeta\b|open ?graph|\bog:?\b|\bseo\b|title and description/
  ],
  [
    'markdown',
    /markdown|\bmd\b|clean text|readable|article text|page content|content of|in markdown|lyrics|transcript|subtitles|captions/
  ],
  [
    'search',
    /\bsearch\b|google maps|google|serp|results for|look up|find .* (about|on)/
  ],
  ['embed', /\bembed\b|embeddable|\biframe\b|oembed/],
  ['preview', /preview|unfurl|link ?card|rich card/]
]

const PROMPT_VERTICALS = Object.keys(PROMPTS)
const LOGO_RULE = PARSE_RULES.find(([name]) => name === 'logo')[1]

const TRANSCRIPT_INTENT = /lyrics|transcript|subtitles|captions/

const keywordVertical = text => {
  const vertical = (PARSE_RULES.find(([, rule]) => rule.test(text)) || [
    'screenshot'
  ])[0]
  return (vertical === 'video' || vertical === 'audio') &&
    TRANSCRIPT_INTENT.test(text)
    ? 'markdown'
    : vertical
}

const hasPhrase = (text, phrase) => {
  const needle = phrase.toLowerCase()
  let from = 0
  while (from <= text.length) {
    const at = text.indexOf(needle, from)
    if (at < 0) return false
    const before = at === 0 || /\W/.test(text[at - 1])
    const end = at + needle.length
    const after = end === text.length || /\W/.test(text[end])
    if (before && after) return true
    from = at + 1
  }
}

const parseLocal = text => {
  const src = text || ''
  const m =
    src.match(/https?:\/\/[^\s]+/) ||
    src.match(/[a-z0-9][a-z0-9-]*(?:\.[a-z0-9-]+)*\.[a-z]{2,}(?:\/[^\s]*)?/i)
  const raw = m ? m[0] : ''
  let url = ''
  if (m) {
    url = raw
    if (!/^https?:\/\//.test(url)) url = 'https://' + url
  }
  const t = (raw ? src.replace(raw, ' ') : src).toLowerCase()
  const phrase = PROMPT_VERTICALS.find(key => hasPhrase(t, PROMPTS[key]))
  const vertical =
    phrase === 'brand' && LOGO_RULE.test(t)
      ? 'logo'
      : phrase || keywordVertical(t)
  return { vertical, url, raw, hasUrl: !!url }
}

const DEFAULT_URLS = {
  ...heroDemoRequests.DEMO_URLS,
  search: heroDemoRequests.SNAPSHOT_DEMOS.search.url
}

const MAPS_COMMAND = /\bmaps\b/i
const MAPS_SURFACE = /\bon google maps\b/i
const WEB_COMMAND = /\bsearch the web\b|\bsearch google\b/i

const SEARCH_DEMOS = {
  search: {
    example: SEARCH_EXAMPLE,
    phrase: PROMPTS.search,
    surface: 'Google',
    url: DEFAULT_URLS.search
  },
  maps: {
    example: MAPS_EXAMPLE,
    phrase: 'search google maps',
    surface: 'Google Maps',
    url: heroDemoRequests.SNAPSHOT_DEMOS.maps.url,
    opts: { type: 'maps' },
    comment: '[{ title, address, rating, ratingCount, price }, …]'
  }
}

const searchAction = text => text.split(/\s+for\s+/i)[0]

const searchDemoFor = text => {
  const action = searchAction(text)
  if (MAPS_COMMAND.test(action)) return SEARCH_DEMOS.maps
  if (WEB_COMMAND.test(action)) return SEARCH_DEMOS.search
  return SEARCH_DEMOS[MAPS_SURFACE.test(text) ? 'maps' : 'search']
}

const isBundledDemoUrl = (url, vertical) =>
  Object.values(SNAPSHOT_DEMOS).some(
    demo =>
      demo.vertical === vertical && demo.url === canonicalDemoUrl(url, vertical)
  )

const searchDemoByUrl = url =>
  Object.values(SEARCH_DEMOS).find(demo => demo.url === url) ||
  SEARCH_DEMOS.search

const assertProductParity = (name, map, { except = [] } = {}) => {
  const exceptSet = new Set(except)
  const expected = Object.keys(PRODUCTS).filter(key => !exceptSet.has(key))
  const missing = expected.filter(key => !(key in map))
  const extra = Object.keys(map).filter(key => !(key in PRODUCTS))
  if (missing.length || extra.length) {
    throw new Error(
      `hero ${name} out of sync with PRODUCTS catalog (missing: ${
        missing.join(', ') || 'none'
      }; extra: ${extra.join(', ') || 'none'})`
    )
  }
}

assertProductParity('AGENT_TASK', AGENT_TASK, { except: ['search'] })
assertProductParity('REQUEST_OPTS', REQUEST_OPTS)
assertProductParity('CODE_TAB', CODE_TAB)
assertProductParity('PROMPTS', PROMPTS)
assertProductParity('DEFAULT_URLS', DEFAULT_URLS)
assertProductParity('PARSE_RULES', Object.fromEntries(PARSE_RULES))

const promptFor = key => {
  const searchDemo = SEARCH_DEMOS[key]
  if (searchDemo) return `${searchDemo.phrase} for ${searchDemo.example.query}`
  const { vertical, url, phrase = PROMPTS[vertical] } = SNAPSHOT_DEMOS[key]
  return `${phrase} of ${demoKey(url)}`
}

const demoPick = key => ({
  prompt: promptFor(key),
  vertical: SEARCH_DEMOS[key] ? 'search' : SNAPSHOT_DEMOS[key].vertical
})

const siteOf = url => shortUrl(url).split('/')[0]

const isDemoSite = (key, url) => {
  if (!url) return false
  if (SEARCH_DEMOS[key]) return url === SEARCH_DEMOS[key].url
  return siteOf(url) === siteOf(SNAPSHOT_DEMOS[key].url)
}

const CYCLE = [
  'markdown',
  'screenshot',
  'metadata',
  'brand',
  'lyrics',
  'extract',
  'instagram',
  'pdf',
  'xarticle',
  'search'
].map(promptFor)

const VERT_BORDER_ACTIVE = rgba(colors.grape7, 0.45)

const derive = (text, override) => {
  const p = parseLocal(text)
  const v = override || p.vertical
  const fullUrl =
    v === 'search'
      ? searchDemoFor(text).url
      : p.url
        ? canonicalDemoUrl(p.url, v)
        : DEFAULT_URLS[v]
  return {
    vertical: v,
    label: PRODUCTS[v].label,
    fullUrl,
    vertBorder: override ? VERT_BORDER_ACTIVE : colors.gray2
  }
}

export {
  agentPrompt,
  INSTALL_COMMENT,
  CODE_TAB,
  PROMPTS,
  PARSE_RULES,
  parseLocal,
  DEFAULT_URLS,
  CYCLE,
  demoPick,
  isBundledDemoUrl,
  isDemoSite,
  searchDemoByUrl,
  derive
}
