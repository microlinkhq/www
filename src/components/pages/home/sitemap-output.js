import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import { theme } from 'theme'
import React from 'react'

import { openHref } from './result-list'

const MAX_ROWS = 50

const countFormat = new Intl.NumberFormat('en-US')

const dateFormat = new Intl.DateTimeFormat('en-US', {
  dateStyle: 'medium',
  timeZone: 'UTC'
})

export const pluralize = (count, noun) =>
  `${countFormat.format(count)} ${noun}${count === 1 ? '' : 's'}`

export const formatLastmod = lastmod => {
  if (!lastmod) return null
  const date = new Date(lastmod)
  return Number.isNaN(date.getTime()) ? null : dateFormat.format(date)
}

export const displayPath = loc => {
  try {
    const { pathname, search } = new URL(loc)
    return `${pathname}${search}`
  } catch {
    return loc
  }
}

const listsOf = data => ({
  urls: data?.urls || [],
  sitemaps: data?.sitemaps || []
})

export const sitemapSummary = data => {
  const { urls, sitemaps } = listsOf(data)
  return [
    urls.length > 0 && pluralize(urls.length, 'URL'),
    sitemaps.length > 0 && `index of ${pluralize(sitemaps.length, 'sitemap')}`
  ]
    .filter(Boolean)
    .join(' · ')
}

export const sitemapRows = data => {
  const { urls, sitemaps } = listsOf(data)
  const rows = [
    ...sitemaps.map(loc => ({ loc, label: loc, date: null })),
    ...urls
      .filter(url => url?.loc)
      .map(({ loc, lastmod }) => ({
        loc,
        label: displayPath(loc),
        date: formatLastmod(lastmod)
      }))
  ]
  return {
    shown: rows.slice(0, MAX_ROWS),
    hidden: Math.max(0, rows.length - MAX_ROWS)
  }
}

export const hasSitemapEntries = data => sitemapRows(data).shown.length > 0

const Row = ({ loc, label, date }) => {
  const href = openHref(loc)
  return (
    <Flex
      css={theme({
        gap: 3,
        py: 2,
        alignItems: 'baseline',
        justifyContent: 'space-between',
        borderBottom: 1,
        borderBottomColor: 'gray1'
      })}
    >
      <Box
        as={href ? 'a' : 'span'}
        href={href || undefined}
        target={href ? '_blank' : undefined}
        rel={href ? 'noopener noreferrer' : undefined}
        css={theme({
          minWidth: 0,
          fontSize: 0,
          fontFamily: 'mono',
          color: 'grape7',
          textDecoration: 'none',
          wordBreak: 'break-all',
          _hover: { textDecoration: 'underline' }
        })}
      >
        {label}
      </Box>
      {date && (
        <Box
          as='span'
          css={theme({
            flexShrink: 0,
            fontSize: 0,
            color: 'gray6',
            fontVariantNumeric: 'tabular-nums'
          })}
        >
          {date}
        </Box>
      )}
    </Flex>
  )
}

export const SitemapOutput = ({ data, maxHeight }) => {
  const { shown, hidden } = sitemapRows(data)
  return (
    <Box css={theme({ p: 4, maxHeight, overflow: 'auto' })}>
      <Box
        as='span'
        css={theme({
          display: 'block',
          pb: 2,
          fontSize: 1,
          fontWeight: 'bold',
          color: 'black',
          fontVariantNumeric: 'tabular-nums'
        })}
      >
        {sitemapSummary(data)}
      </Box>
      {shown.map(row => (
        <Row key={row.loc} {...row} />
      ))}
      {hidden > 0 && (
        <Box
          as='span'
          css={theme({ display: 'block', pt: 3, fontSize: 0, color: 'gray6' })}
        >
          {`+${countFormat.format(hidden)} more ${
            hidden === 1 ? 'entry' : 'entries'
          } in the JSON tab`}
        </Box>
      )}
    </Box>
  )
}
