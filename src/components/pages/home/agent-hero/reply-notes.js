import { searchDemoByUrl } from 'components/pages/home/hero/constants'

const FALLBACK_NOTE = 'I wasn’t sure what you wanted, so I took a screenshot.'

const EXAMPLE_PAGE_NOTE =
  'I couldn’t read a public URL in your message, so I used an example page. Add one, like example.com, to use yours.'

const exampleSearchNote = fullUrl =>
  `This demo only searches saved queries, so these results are for “${
    searchDemoByUrl(fullUrl).example.query
  }”.`

const exampleNote = ({ vertical, fullUrl }) =>
  vertical === 'search' ? exampleSearchNote(fullUrl) : EXAMPLE_PAGE_NOTE

export const replyNotes = D =>
  [
    D.actionMatched === false && FALLBACK_NOTE,
    D.ranExample && exampleNote(D)
  ].filter(Boolean)
