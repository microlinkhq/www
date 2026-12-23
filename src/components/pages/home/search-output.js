import { extractDomain } from 'helpers/extract-domain'
import { domainIconUrl } from 'helpers/unavatar'
import React from 'react'

import {
  ResultLine,
  ResultList,
  ResultRow,
  ResultTile,
  joinFacts
} from './result-list'

const MAX_RESULTS = 5
const BREADCRUMB_SEPARATOR = ' › '

const parse = url => {
  try {
    return new URL(url)
  } catch {
    return null
  }
}

export const resultHost = url => extractDomain(url, null) || null

const decodeSegment = segment => {
  try {
    return decodeURIComponent(segment)
  } catch {
    return segment
  }
}

export const resultBreadcrumb = url => {
  const parsed = parse(url)
  if (!parsed) return null
  const segments = parsed.pathname.split('/').filter(Boolean)
  return [resultHost(url), ...segments.map(decodeSegment)].join(
    BREADCRUMB_SEPARATOR
  )
}

export const webResultIcon = (result, pageHostname) => {
  const host = resultHost(result?.url)
  return host ? domainIconUrl(host, pageHostname) : null
}

export const webResultLinks = result => {
  const parsed = parse(result.url)
  if (!parsed) return []
  return [
    { label: 'Open page', href: parsed.href },
    { label: resultHost(result.url), href: parsed.origin }
  ]
}

export const SearchOutput = ({ data, maxHeight }) => (
  <ResultList maxHeight={maxHeight}>
    {(data.results || []).slice(0, MAX_RESULTS).map((result, index) => (
      <ResultRow
        key={result.url || result.title}
        tile={
          <ResultTile
            src={webResultIcon(result)}
            title={resultHost(result.url) || result.title}
            fit='icon'
          />
        }
        title={result.title}
        href={parse(result.url)?.href}
        links={webResultLinks(result)}
      >
        <ResultLine color='gray8'>
          {joinFacts([`#${index + 1}`, resultHost(result.url)])}
        </ResultLine>
        <ResultLine color='gray8'>{result.description}</ResultLine>
        <ResultLine mono>{resultBreadcrumb(result.url)}</ResultLine>
      </ResultRow>
    ))}
  </ResultList>
)
