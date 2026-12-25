import { AGENT_SEARCH } from './agent-search.js'
import { loadSearchIndex, searchMarkdown } from './site-search.js'

const MAX_QUERY_LENGTH = 500
const RETRY_AFTER_SECONDS = '60'

const BASE_HEADERS = {
  'content-type': 'text/markdown; charset=utf-8',
  'access-control-allow-origin': '*',
  'cross-origin-resource-policy': 'cross-origin',
  'x-content-type-options': 'nosniff',
  'x-robots-tag': 'noindex'
}

const CACHEABLE = { 'cache-control': 'public, max-age=300, s-maxage=86400' }
const NOT_CACHEABLE = { 'cache-control': 'no-store' }

const respond = (status, body, headers) =>
  new Response(body, { status, headers: { ...BASE_HEADERS, ...headers } })

const badRequest = message =>
  respond(
    400,
    `# Invalid search\n\n${message} Use ${AGENT_SEARCH.endpoint}\n`,
    NOT_CACHEABLE
  )

export const createSearchHandler = readIndex => {
  let index

  const openIndex = () => {
    index ??= loadSearchIndex(readIndex())
    return index
  }

  return request => {
    const query = new URL(request.url).searchParams.get('q')?.trim()
    if (!query) return badRequest('The q parameter is required.')
    if (query.length > MAX_QUERY_LENGTH) {
      return badRequest(
        `The q parameter takes up to ${MAX_QUERY_LENGTH} characters.`
      )
    }

    try {
      return respond(200, searchMarkdown(openIndex(), query), CACHEABLE)
    } catch (error) {
      console.error('site search failed', error)
      return respond(
        503,
        '# Search unavailable\n\nTry again in a minute, or browse every page at https://microlink.io/llms.txt.\n',
        { ...NOT_CACHEABLE, 'retry-after': RETRY_AFTER_SECONDS }
      )
    }
  }
}
