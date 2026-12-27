import { sdkExample } from 'components/patterns/ExamplesSwitcher/sdk-example'

export const FILTERED_SEARCH = {
  query: 'web scraping',
  filters: {
    from: '2026-11-01',
    to: '2026-11-30',
    include: ['github.com', 'news.ycombinator.com']
  },
  results: [
    {
      title: 'The Web Scraping Insider',
      url: 'https://github.com/The-Web-Scraping-Insider',
      date: '2026-11-04T12:00:00.000Z'
    },
    {
      title: 'golang-web-scraping',
      url: 'https://github.com/topics/golang-web-scraping',
      date: '2026-11-28T12:00:00.000Z'
    }
  ]
}

const toQuoted = value => `'${value}'`

const toSearchCode = ({ query, filters: { from, to, include } }) =>
  sdkExample(`const page = await microlink.search(${toQuoted(query)}, {
  from: ${toQuoted(from)},
  to: ${toQuoted(to)},
  include: [${include.map(toQuoted).join(', ')}]
})

console.log(page.results)`)

export const FILTERED_SEARCH_CODE = toSearchCode(FILTERED_SEARCH)
