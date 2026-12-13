import React from 'react'

import { placeThumbnail } from './place-thumbnail'
import {
  ResultLine,
  ResultList,
  ResultRow,
  ResultTile,
  joinFacts
} from './result-list'

const MAX_PLACES = 5
const MAX_EXTRA_TYPES = 4
const COORDINATE_DIGITS = 4
const GOOGLE_MAPS_PLACE_URL = 'https://www.google.com/maps?cid='

const countFormat = new Intl.NumberFormat('en-US')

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
  const value = hours[day]
  if (!value || value === 'Closed') return null
  return `Open ${day} ${value}`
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

export const MapsOutput = ({ data, maxHeight }) => {
  const places = (data.results || []).slice(0, MAX_PLACES)
  if (places.length === 0) {
    return (
      <ResultList maxHeight={maxHeight}>
        <ResultLine>No places matched this search.</ResultLine>
      </ResultList>
    )
  }
  return (
    <ResultList maxHeight={maxHeight}>
      {places.map(place => (
        <ResultRow
          key={place.cid || place.title}
          tile={<ResultTile src={placeThumbnail(place)} title={place.title} />}
          title={place.title}
          href={googleMapsUrl(place)}
          links={placeLinks(place)}
        >
          <ResultLine color='gray8'>{placeFacts(place)}</ResultLine>
          <ResultLine color='gray8'>{place.description}</ResultLine>
          <ResultLine>{extraTypes(place)}</ResultLine>
          <ResultLine>{hoursToday(place)}</ResultLine>
          <ResultLine>{place.address}</ResultLine>
          <ResultLine mono>{coordinates(place)}</ResultLine>
        </ResultRow>
      ))}
    </ResultList>
  )
}
