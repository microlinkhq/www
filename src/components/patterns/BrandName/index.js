import React from 'react'
import { theme } from 'theme'

import Box from 'components/elements/Box'

import { BRANDS } from './brands'

const BRAND_PATTERN = new RegExp(
  `(?<![\\w@./-])(${Object.keys(BRANDS).join(
    '|'
  )})(?![\\w-])((?:[’']s)?[,.;:!?)”]*)`,
  'g'
)

export const BrandLogo = ({ brand }) => {
  const { hex, path } = BRANDS[brand]
  return (
    <Box
      as='svg'
      aria-hidden
      viewBox='0 0 24 24'
      fill={`#${hex}`}
      css={theme({
        width: '0.8em',
        height: '0.8em',
        flexShrink: 0,
        alignSelf: 'center'
      })}
    >
      <path d={path} />
    </Box>
  )
}

export const BrandName = ({ brand, children = brand }) => (
  <Box
    as='span'
    css={theme({
      display: 'inline-flex',
      alignItems: 'baseline',
      gap: 1,
      whiteSpace: 'nowrap'
    })}
  >
    <BrandLogo brand={brand} />
    {children}
  </Box>
)

export const withBrandLogos = text => {
  if (typeof text !== 'string') return text
  const nodes = []
  let cursor = 0
  for (const match of text.matchAll(BRAND_PATTERN)) {
    const [whole, brand] = match
    if (match.index > cursor) nodes.push(text.slice(cursor, match.index))
    nodes.push(
      <BrandName key={`${brand}-${match.index}`} brand={brand}>
        {whole}
      </BrandName>
    )
    cursor = match.index + whole.length
  }
  if (cursor === 0) return text
  if (cursor < text.length) nodes.push(text.slice(cursor))
  return <span key={text}>{nodes}</span>
}
