import { PRODUCTS, PRODUCT_TILES } from 'data/products'
import { SEARCH_EXAMPLE } from 'data/google-examples'
import { agentPromptFor, agentUrlPrompt } from 'helpers/agent-prompt'
import heroDemoRequests from 'components/pages/home/hero-demo-requests'

const { DEMO_URLS, REQUEST_OPTS } = heroDemoRequests

const FIELDS = {
  screenshot: ['url', 'type', 'size', 'width', 'height'],
  animated: ['url', 'type', 'size', 'width', 'height'],
  pdf: ['url', 'type', 'size'],
  markdown: ['markdown'],
  html: ['html'],
  text: ['text'],
  metadata: [
    'title',
    'description',
    'author',
    'publisher',
    'date',
    'lang',
    'image',
    'logo'
  ],
  extract: ['title', 'price', 'currency', 'rating', 'reviews', 'image'],
  brand: [
    'logo',
    'colors',
    'typography',
    'layout',
    'components',
    'colorScheme'
  ],
  technologies: ['name', 'categories'],
  lighthouse: ['categories', 'audits'],
  sitemap: ['urls', 'sitemaps'],
  preview: ['title', 'description', 'image', 'logo', 'url'],
  embed: ['html', 'scripts'],
  video: ['url', 'type', 'duration', 'size', 'width', 'height'],
  audio: ['url', 'type', 'duration', 'size'],
  search: ['title', 'url', 'description'],
  function: ['isFulfilled', 'value', 'profiling', 'logging']
}

const searchCall = {
  code: `import createClient from 'microlink.io'

const microlink = createClient({ apiKey: process.env.MICROLINK_API_KEY })

const page = await microlink.search('${SEARCH_EXAMPLE.query}')

console.log(page.results)`,
  prompt: agentPromptFor(
    `search Google for "${SEARCH_EXAMPLE.query}" and return the structured results`
  )
}

const urlCall = id => ({
  request: { url: DEMO_URLS[id], ...REQUEST_OPTS[id] },
  prompt: agentUrlPrompt(id, DEMO_URLS[id])
})

const toApi = id => ({
  id,
  ...PRODUCTS[id],
  tile: PRODUCT_TILES[id],
  fields: FIELDS[id],
  ...(id === 'search' ? searchCall : urlCall(id))
})

export const GROUPS = [
  {
    id: 'capture',
    label: 'Capture',
    title: 'Free screenshot and PDF APIs',
    description: 'Any page as an image, a recording or a document.',
    ids: ['screenshot', 'animated', 'pdf']
  },
  {
    id: 'content',
    label: 'Content',
    title: 'Free content APIs',
    description: 'The page itself, in the format your model or app reads.',
    ids: ['markdown', 'html', 'text']
  },
  {
    id: 'data',
    label: 'Data',
    title: 'Free web data APIs',
    description: 'Structured fields from any page, returned as JSON.',
    ids: [
      'metadata',
      'extract',
      'brand',
      'technologies',
      'lighthouse',
      'sitemap'
    ]
  },
  {
    id: 'media',
    label: 'Media',
    title: 'Free media and embed APIs',
    description: 'Link previews, players and the files behind them.',
    ids: ['preview', 'embed', 'video', 'audio']
  },
  {
    id: 'browser',
    label: 'Search and code',
    title: 'Free search and browser APIs',
    description: 'Google results, and your own code in a hosted browser.',
    ids: ['search', 'function']
  }
].map(({ ids, ...group }) => ({ ...group, apis: ids.map(toApi) }))

export const APIS = GROUPS.flatMap(group => group.apis)

export const ALL_GROUPS = 'all'

export const GROUP_OPTIONS = [
  { value: ALL_GROUPS, label: 'All APIs' },
  ...GROUPS.map(({ id, label }) => ({ value: id, label }))
]

export const groupIdOf = value =>
  GROUPS.some(group => group.id === value) ? value : ALL_GROUPS

export const groupsFor = groupId =>
  groupId === ALL_GROUPS ? GROUPS : GROUPS.filter(({ id }) => id === groupId)
