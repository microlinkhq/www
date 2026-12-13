import React from 'react'
import { describe, expect, test } from 'vitest'

import {
  MapsOutput,
  coordinates,
  extraTypes,
  googleMapsUrl,
  hoursToday,
  placeFacts,
  placeLinks
} from '../../../../../src/components/pages/home/maps-output'
import { renderMarkup } from '../../../../utils/render-markup'

const MONDAY = new Date('2026-12-14T12:00:00')

const PLACE = {
  title: 'D-Sunset Madrid',
  address: 'C. de Espoz y Mina, 14, Madrid',
  latitude: 40.4156335,
  longitude: -3.7023857999999996,
  rating: 4.8,
  ratingCount: 2539,
  type: 'Restaurant',
  types: [
    'Restaurant',
    'Bar',
    'Brunch restaurant',
    'Cocktail bar',
    'Diner',
    'Tapas bar',
    'Tapas restaurant'
  ],
  description: 'Rooftop brunch with city views.',
  cid: '5630448866125061776',
  phone: { number: '+34 636 35 58 08' },
  opening: { hours: { Monday: '8 AM–12 AM', Sunday: '9 AM–12 AM' } },
  booking: { links: ['https://d-sunset.com/book'] },
  url: 'https://www.d-sunset.com/'
}

describe('google maps place data', () => {
  test('facts lead with rating, review count, type and price', () => {
    expect(placeFacts({ ...PLACE, price: { level: '€10–20' } })).toBe(
      '★ 4.8 · (2,539) · Restaurant · €10–20'
    )
    expect(placeFacts({ title: 'Bare' })).toBe('')
  })

  test('the other types are listed after the main one, capped with a count', () => {
    expect(extraTypes(PLACE)).toBe(
      'Bar · Brunch restaurant · Cocktail bar · Diner · +2 more'
    )
    expect(extraTypes({ type: 'Bar', types: ['Bar'] })).toBe('')
    expect(extraTypes({})).toBe('')
  })

  test("today's hours come from the visitor's weekday", () => {
    expect(hoursToday(PLACE, MONDAY)).toBe('Open Monday 8 AM–12 AM')
    expect(hoursToday(PLACE, new Date('2026-12-15T12:00:00'))).toBeNull()
    expect(hoursToday({}, MONDAY)).toBeNull()
    expect(
      hoursToday({ opening: { hours: { Monday: 'Closed' } } }, MONDAY)
    ).toBeNull()
  })

  test('coordinates round to four decimals, about 11 meters', () => {
    expect(coordinates(PLACE)).toBe('40.4156, -3.7024')
    expect(coordinates({ latitude: 40 })).toBeNull()
  })

  test('links open the place on Google Maps, its website, phone and booking', () => {
    expect(placeLinks(PLACE)).toEqual([
      {
        label: 'Google Maps',
        href: 'https://www.google.com/maps?cid=5630448866125061776'
      },
      { label: 'd-sunset.com', href: 'https://www.d-sunset.com/' },
      { label: '+34 636 35 58 08', href: 'tel:+34636355808' },
      { label: 'Book a table', href: 'https://d-sunset.com/book' }
    ])
    expect(placeLinks({ title: 'Bare', url: 'not a url' })).toEqual([])
    expect(googleMapsUrl({})).toBeNull()
  })

  test('each row renders every field, with the title linking to Google Maps', () => {
    const html = renderMarkup(
      <MapsOutput data={{ results: [PLACE] }} maxHeight='400px' />
    )
    expect(html).toMatch(
      /<a[^>]*href="https:\/\/www\.google\.com\/maps\?cid=5630448866125061776"[^>]*>D-Sunset Madrid<\/a>/
    )
    ;[
      'Rooftop brunch with city views.',
      'Bar · Brunch restaurant',
      'C. de Espoz y Mina, 14, Madrid',
      '40.4156, -3.7024',
      '>d-sunset.com<',
      'href="tel:+34636355808"',
      '>Book a table<'
    ].forEach(text => expect(html).toContain(text))
    expect(html.match(/target="_blank"/g)).toHaveLength(4)
  })

  test('no places says so', () => {
    const html = renderMarkup(<MapsOutput data={{ results: [] }} />)
    expect(html).toContain('No places matched this search.')
  })

  test('a place with only a title still renders, with no links', () => {
    const html = renderMarkup(
      <MapsOutput data={{ results: [{ title: 'Bare' }] }} />
    )
    expect(html).toContain('Bare')
    expect(html).not.toContain('<a')
  })

  test('a booking link that is not http or tel is dropped', () => {
    const html = renderMarkup(
      <MapsOutput
        data={{
          results: [
            {
              title: 'Cafe',
              cid: '1',
              booking: { links: ['javascript:alert(1)'] }
            }
          ]
        }}
      />
    )
    expect(html).toContain('Google Maps')
    expect(html).not.toContain('javascript:')
  })

  test('shows at most five places', () => {
    const results = Array.from({ length: 8 }, (_, n) => ({
      title: `Place ${n}`,
      cid: String(n)
    }))
    const html = renderMarkup(<MapsOutput data={{ results }} />)
    expect(html).toContain('Place 4')
    expect(html).not.toContain('Place 5')
  })
})
