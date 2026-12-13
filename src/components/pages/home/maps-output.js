import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import { theme } from 'theme'
import React, { useState } from 'react'

import { PLACE_THUMBNAIL_PX, placeThumbnail } from './place-thumbnail'

const MAX_PLACES = 5
const MAX_EXTRA_TYPES = 4
const COORDINATE_DIGITS = 4
const GOOGLE_MAPS_PLACE_URL = 'https://www.google.com/maps?cid='

const countFormat = new Intl.NumberFormat('en-US')

const joinFacts = facts => facts.filter(Boolean).join(' · ')

export const placeFacts = place =>
  joinFacts([
    place.rating && `★ ${place.rating}`,
    place.ratingCount && `(${countFormat.format(place.ratingCount)})`,
    place.type,
    place.price?.level
  ])

export const extraTypes = place => {
  const others = (place.types || []).filter(type => type !== place.type)
  const shown = others.slice(0, MAX_EXTRA_TYPES)
  const hidden = others.length - shown.length
  return joinFacts([...shown, hidden > 0 && `+${hidden} more`])
}

export const hoursToday = (place, now = new Date()) => {
  const hours = place.opening?.hours
  if (!hours) return null
  const day = now.toLocaleDateString('en-US', { weekday: 'long' })
  return hours[day] ? `Open ${day} ${hours[day]}` : null
}

export const coordinates = place =>
  Number.isFinite(place.latitude) && Number.isFinite(place.longitude)
    ? `${place.latitude.toFixed(COORDINATE_DIGITS)}, ${place.longitude.toFixed(
      COORDINATE_DIGITS
    )}`
    : null

const hostnameOf = url => {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return null
  }
}

const telHref = number => `tel:${number.replace(/[^\d+]/g, '')}`

export const googleMapsUrl = place =>
  place.cid ? `${GOOGLE_MAPS_PLACE_URL}${place.cid}` : null

export const placeLinks = place =>
  [
    googleMapsUrl(place) && {
      label: 'Google Maps',
      href: googleMapsUrl(place)
    },
    hostnameOf(place.url) && { label: hostnameOf(place.url), href: place.url },
    place.phone?.number && {
      label: place.phone.number,
      href: telHref(place.phone.number)
    },
    place.booking?.links?.[0] && {
      label: 'Book a table',
      href: place.booking.links[0]
    }
  ].filter(Boolean)

const PlaceThumb = ({ place }) => {
  const [failed, setFailed] = useState(false)
  const src = placeThumbnail(place)
  const tile = {
    width: `${PLACE_THUMBNAIL_PX}px`,
    height: `${PLACE_THUMBNAIL_PX}px`,
    flexShrink: 0,
    borderRadius: 3,
    bg: 'gray1'
  }
  if (!src || failed) {
    return (
      <Flex
        aria-hidden='true'
        css={theme({
          ...tile,
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: 2,
          fontWeight: 'bold',
          color: 'gray6'
        })}
      >
        {(place.title || '?').charAt(0)}
      </Flex>
    )
  }
  return (
    <Box
      as='img'
      src={src}
      alt=''
      width={PLACE_THUMBNAIL_PX}
      height={PLACE_THUMBNAIL_PX}
      decoding='async'
      referrerPolicy='no-referrer'
      onError={() => setFailed(true)}
      css={theme({ ...tile, objectFit: 'cover', display: 'block' })}
    />
  )
}

const Line = ({ color = 'gray6', mono = false, children }) =>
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
          fontVariantNumeric: 'tabular-nums'
        })}
      >
        {children}
      </Box>
      )
    : null

const PlaceLinks = ({ links }) =>
  links.length > 0 && (
    <Flex
      as='span'
      css={theme({ flexWrap: 'wrap', columnGap: 3, rowGap: 1, mt: 2 })}
    >
      {links.map(({ label, href }) => (
        <Box
          key={href}
          as='a'
          href={href}
          target={href.startsWith('tel:') ? undefined : '_blank'}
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

const PlaceRow = ({ place }) => {
  const titleHref = googleMapsUrl(place)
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
      <PlaceThumb place={place} />
      <Box css={theme({ minWidth: 0 })}>
        <Box
          as={titleHref ? 'a' : 'span'}
          href={titleHref || undefined}
          target={titleHref ? '_blank' : undefined}
          rel={titleHref ? 'noopener noreferrer' : undefined}
          css={theme({
            display: 'block',
            fontSize: 1,
            fontWeight: 'bold',
            color: 'black',
            textDecoration: 'none',
            _hover: { textDecoration: 'underline' }
          })}
        >
          {place.title}
        </Box>
        <Line color='gray8'>{placeFacts(place)}</Line>
        <Line color='gray8'>{place.description}</Line>
        <Line>{extraTypes(place)}</Line>
        <Line>{hoursToday(place)}</Line>
        <Line>{place.address}</Line>
        <Line mono>{coordinates(place)}</Line>
        <PlaceLinks links={placeLinks(place)} />
      </Box>
    </Flex>
  )
}

export const MapsOutput = ({ data, maxHeight }) => (
  <Box css={theme({ p: 4, maxHeight, overflow: 'auto' })}>
    <Flex css={theme({ flexDirection: 'column' })}>
      {(data.results || []).slice(0, MAX_PLACES).map(place => (
        <PlaceRow key={place.cid || place.title} place={place} />
      ))}
    </Flex>
  </Box>
)
