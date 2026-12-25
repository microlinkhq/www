import { SITE_URL } from './page-markdown.js'

export const SEARCH_PATH = '/.well-known/search'

export const AGENT_SEARCH = {
  instructions:
    'Use this search API to find relevant content across this site with keywords or natural-language queries, instead of crawling individual pages. Results are returned in Markdown.',
  endpoint: `${SITE_URL}${SEARCH_PATH}?q={query}`,
  method: 'GET',
  documentation:
    'https://developers.cloudflare.com/ai-search/how-to/search-for-agents/'
}

const FRONT_MATTER = [
  '---',
  'agent:',
  ...Object.entries(AGENT_SEARCH).map(
    ([key, value]) => `  ${key}: ${JSON.stringify(value)}`
  ),
  '---'
].join('\n')

export const withAgentFrontMatter = markdown => `${FRONT_MATTER}\n\n${markdown}`
