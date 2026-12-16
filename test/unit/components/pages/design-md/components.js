import React from 'react'
import { expect, test } from 'vitest'

import { renderMarkup, textOf } from '../../../../utils/render-markup'
import { renderStyles } from '../../../../utils/render-styles'
import { Components } from '../../../../../src/components/pages/design-md/components'
import stripe from '../../../../utils/fixtures/brand/stripe.com.json'

test('names the components the page did not have', () => {
  const brand = { ...stripe, components: { ...stripe.components, input: null } }
  expect(textOf(renderMarkup(<Components brand={brand} />))).toContain(
    'Not read: input.'
  )
})

test('names nothing when every component was read', () => {
  const brand = {
    ...stripe,
    components: { ...stripe.components, input: { background: '#FFFFFF' } }
  }
  expect(textOf(renderMarkup(<Components brand={brand} />))).not.toContain(
    'Not read'
  )
})

const BRAND = {
  colors: { background: '#FFFFFF', text: '#000000' },
  typography: { scale: { body: { font: 'Inter', size: 15, weight: 400 } } },
  logo: { wordmark: { url: 'wordmark.svg', height: 40 } },
  components: {
    button: {
      primary: {
        background: '#111111',
        color: '#FFFFFF',
        radius: null,
        padding: [0, 16, 0, 16],
        size: 14,
        hover: { color: '#EEEEEE' },
        focus: { outline: '2px solid #0000FF' }
      },
      secondary: {
        background: '#DDDDDD',
        color: '#000000',
        radius: 6,
        padding: [0, 16, 8, 16]
      }
    },
    link: { color: '#0000FF', hover: { color: '#FF0000' } },
    nav: { height: 64, sticky: true },
    card: { background: '#FAFAFA' },
    input: null
  }
}

const rendered = renderStyles(<Components brand={BRAND} />)
const renderedText = textOf(rendered.html)

test('each button shows its label, and a hover sample when it has a hover', () => {
  expect(renderedText).toContain(
    'Get started primary · fixed height not measured'
  )
  expect(renderedText).toContain('Get started primary · hover')
  expect(renderedText).toContain('Learn more secondary')
  expect(renderedText).not.toContain('secondary · hover')
})

test('only a button with no vertical padding warns about its height', () => {
  expect(renderedText).not.toContain('secondary · fixed height')
  expect(renderedText).not.toContain('hover · fixed height')
})

test('the hover sample keeps every base value its hover leaves alone', () => {
  const forced = rendered.css.match(/\.[\w-]+\{[^}]*color:#EEEEEE[^}]*\}/)
  expect(forced[0]).toContain('background:#111111')
  expect(rendered.css).toMatch(/:hover\{color:#EEEEEE;?\}/)
  expect(rendered.css).toContain('outline:2px solid #0000FF')
})

test('a missing radius is left out, a measured one is written', () => {
  expect(rendered.css).not.toContain('nullpx')
  expect(rendered.css).toContain('border-radius:6px')
})

test('a single button variant renders alone', () => {
  const brand = {
    ...BRAND,
    components: { button: { primary: BRAND.components.button.primary } }
  }
  expect(textOf(renderStyles(<Components brand={brand} />).html)).not.toContain(
    'Learn more'
  )
})

test('the link names its hover color', () => {
  expect(renderedText).toContain('link · hover #FF0000')
  const brand = { ...BRAND, components: { link: { color: '#0000FF' } } }
  expect(textOf(renderStyles(<Components brand={brand} />).html)).toMatch(
    /link Not read/
  )
})

test('the nav shows the wordmark at most 28px tall, and says it is sticky', () => {
  expect(rendered.html).toMatch(/<img src="wordmark.svg" alt="" height="28"/)
  expect(renderedText).toContain('nav · 64px · sticky')
  const brand = {
    ...BRAND,
    logo: {},
    components: { nav: { height: 60, sticky: false } }
  }
  const text = textOf(renderStyles(<Components brand={brand} />).html)
  expect(text).toContain('Brand')
  expect(text).toContain('nav · 60px')
  expect(text).not.toContain('sticky')
})

test('says so when no component was read', () => {
  expect(
    textOf(renderStyles(<Components brand={{ components: {} }} />).html)
  ).toContain('No component tokens were read from this page.')
})

test('samples take the body font and size, buttons their own size', () => {
  expect(rendered.html).toContain(
    'font-family:&quot;Brand Preview Inter&quot;, &quot;Inter&quot;, sans-serif;font-size:15px'
  )
  expect(rendered.css).toContain('font-size:14px')
})

test('a link is underlined unless it says otherwise', () => {
  expect(rendered.html).toMatch(/color:#0000FF;text-decoration:underline/)
  const brand = {
    ...BRAND,
    components: { link: { color: '#0000FF', decoration: 'none' } }
  }
  expect(renderStyles(<Components brand={brand} />).html).toContain(
    'text-decoration:none'
  )
})

test('a nav with no background of its own takes the page background', () => {
  expect(rendered.html).toContain('height:64px;background:#FFFFFF')
})

test('an input renders even when there is no card', () => {
  const brand = { ...BRAND, components: { input: { background: '#FFFFFF' } } }
  expect(textOf(renderStyles(<Components brand={brand} />).html)).toMatch(
    / input Not read/
  )
})

test('a wordmark with no url falls back to the name, one with no height to 28px', () => {
  const withWordmark = wordmark =>
    renderStyles(
      <Components
        brand={{
          ...BRAND,
          logo: { wordmark },
          components: { nav: { height: 60 } }
        }}
      />
    ).html
  expect(withWordmark({ url: null, height: 40 })).toContain(
    '<strong>Brand</strong>'
  )
  expect(withWordmark({ url: 'mark.svg', height: null })).toMatch(
    /<img src="mark.svg" alt="" height="28"/
  )
})

test('a nav with no measured height shows no height', () => {
  const navWith = nav =>
    renderStyles(<Components brand={{ ...BRAND, components: { nav } }} />).html
  const unmeasured = navWith({ height: null, sticky: true })
  expect(textOf(unmeasured)).toContain('nav · sticky')
  expect(unmeasured).not.toMatch(/nullpx|height:\s*null/)
  expect(textOf(navWith({ height: 60 }))).toContain('nav · 60px')
})
