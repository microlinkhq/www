import React from 'react'
import { theme } from 'theme'

import Box from 'components/elements/Box'

import { BRANDS } from './brands'

const patterns = new WeakMap()

const escapeRegExp = text => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

const patternFor = brands => {
  if (!patterns.has(brands)) {
    const names = Object.keys(brands)
      .sort((a, b) => b.length - a.length)
      .map(escapeRegExp)
      .join('|')
    patterns.set(
      brands,
      new RegExp(
        `(?<![\\w@./-])(${names})(?![\\w-])((?:[’']s)?[,.;:!?)”]*)`,
        'g'
      )
    )
  }
  return patterns.get(brands)
}

export const BrandLogo = ({ brand, icon = BRANDS[brand] }) => {
  const { hex, path, paths = [path] } = icon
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
      {paths.map(d => (
        <path key={d} d={d} fillRule='evenodd' />
      ))}
    </Box>
  )
}

export const BrandName = ({ brand, icon, children = brand }) => (
  <Box
    as='span'
    css={theme({
      display: 'inline-flex',
      alignItems: 'baseline',
      gap: 1,
      whiteSpace: 'nowrap'
    })}
  >
    <BrandLogo brand={brand} icon={icon} />
    {children}
  </Box>
)

export const withBrandLogos = (text, brands = BRANDS) => {
  if (typeof text !== 'string') return text
  const nodes = []
  let cursor = 0
  for (const match of text.matchAll(patternFor(brands))) {
    const [whole, brand] = match
    if (match.index > cursor) nodes.push(text.slice(cursor, match.index))
    nodes.push(
      <BrandName
        key={`${brand}-${match.index}`}
        brand={brand}
        icon={brands[brand]}
      >
        {whole}
      </BrandName>
    )
    cursor = match.index + whole.length
  }
  if (cursor === 0) return text
  if (cursor < text.length) nodes.push(text.slice(cursor))
  return <span key={text}>{nodes}</span>
}
