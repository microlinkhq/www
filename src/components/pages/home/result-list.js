import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import { theme } from 'theme'
import React, { useState } from 'react'

export const RESULT_TILE_PX = 64

const ICON_PX = 32

const joinable = facts => facts.filter(Boolean)

export const joinFacts = facts => joinable(facts).join(' · ')

const tileStyle = {
  width: `${RESULT_TILE_PX}px`,
  height: `${RESULT_TILE_PX}px`,
  flexShrink: 0,
  borderRadius: 3,
  bg: 'gray1',
  overflow: 'hidden'
}

const Initial = ({ title }) => (
  <Flex
    aria-hidden='true'
    css={theme({
      ...tileStyle,
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: 2,
      fontWeight: 'bold',
      color: 'gray6'
    })}
  >
    {(title || '?').charAt(0).toUpperCase()}
  </Flex>
)

export const ResultTile = ({ src, title, fit = 'cover' }) => {
  const [failed, setFailed] = useState(false)
  if (!src || failed) return <Initial title={title} />
  const isIcon = fit === 'icon'
  const imageSize = isIcon ? ICON_PX : RESULT_TILE_PX
  return (
    <Flex
      css={theme({
        ...tileStyle,
        alignItems: 'center',
        justifyContent: 'center'
      })}
    >
      <Box
        as='img'
        src={src}
        alt=''
        width={imageSize}
        height={imageSize}
        decoding='async'
        referrerPolicy='no-referrer'
        onError={() => setFailed(true)}
        css={theme({
          width: `${imageSize}px`,
          height: `${imageSize}px`,
          objectFit: isIcon ? 'contain' : 'cover',
          display: 'block'
        })}
      />
    </Flex>
  )
}

export const ResultLine = ({ color = 'gray6', mono = false, children }) =>
  children
    ? (
      <Box
        as='span'
        css={theme({
          display: 'block',
          mt: 1,
          fontSize: 0,
          color,
          fontFamily: mono ? 'mono' : 'sans',
          fontVariantNumeric: 'tabular-nums',
          wordBreak: 'break-word'
        })}
      >
        {children}
      </Box>
      )
    : null

const OPENABLE_PROTOCOLS = new Set(['http:', 'https:', 'tel:'])

export const openHref = href => {
  try {
    const { protocol } = new URL(href)
    return OPENABLE_PROTOCOLS.has(protocol) ? href : null
  } catch {
    return null
  }
}

const linkTarget = href => (href.startsWith('tel:') ? undefined : '_blank')

export const ResultLinks = ({ links }) => {
  const open = links.flatMap(({ label, href }) => {
    const safe = openHref(href)
    return safe ? [{ label, href: safe }] : []
  })
  if (open.length === 0) return null
  return (
    <Flex
      as='span'
      css={theme({ flexWrap: 'wrap', columnGap: 3, rowGap: 1, mt: 2 })}
    >
      {open.map(({ label, href }) => (
        <Box
          key={href}
          as='a'
          href={href}
          target={linkTarget(href)}
          rel='noopener noreferrer'
          css={theme({
            fontSize: 0,
            color: 'grape7',
            textDecoration: 'none',
            py: 1,
            _hover: { textDecoration: 'underline' }
          })}
        >
          {label}
        </Box>
      ))}
    </Flex>
  )
}

export const ResultRow = ({ tile, title, href, children, links = [] }) => {
  const destination = openHref(href)
  return (
    <Flex
      css={theme({
        gap: 3,
        alignItems: 'flex-start',
        py: 3,
        borderBottom: 1,
        borderBottomColor: 'gray1'
      })}
    >
      {tile}
      <Box css={theme({ minWidth: 0 })}>
        <Box
          as={destination ? 'a' : 'span'}
          href={destination || undefined}
          target={destination ? linkTarget(destination) : undefined}
          rel={destination ? 'noopener noreferrer' : undefined}
          css={theme({
            display: 'block',
            fontSize: 1,
            fontWeight: 'bold',
            color: 'black',
            textDecoration: 'none',
            _hover: { textDecoration: 'underline' }
          })}
        >
          {title}
        </Box>
        {children}
        <ResultLinks links={links} />
      </Box>
    </Flex>
  )
}

export const ResultList = ({ maxHeight, children }) => (
  <Box css={theme({ p: 4, maxHeight, overflow: 'auto' })}>
    <Flex css={theme({ flexDirection: 'column' })}>{children}</Flex>
  </Box>
)
