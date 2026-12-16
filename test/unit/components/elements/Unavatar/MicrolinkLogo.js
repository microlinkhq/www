import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test, vi } from 'vitest'

const rendered = vi.hoisted(() => [])

vi.mock('../../../../../src/components/elements/Unavatar/styles', () => ({
  StyledImage: props => {
    rendered.push(props)
    return <img alt={props.alt} src={props.src} />
  }
}))

const { MicrolinkLogo } = await import(
  '../../../../../src/components/elements/Unavatar/MicrolinkLogo'
)

const renderLogo = props => {
  rendered.length = 0
  const html = renderToStaticMarkup(<MicrolinkLogo {...props} />)
  return { html, image: rendered[0] }
}

test('reads the domain icon from unavatar, never the rate-limited API', () => {
  const { image } = renderLogo({ url: 'https://vercel.com/pricing' })
  expect(image.src).toMatch(/^https:\/\/unavatar\.io\/domain\/vercel\.com\?/)
  expect(image.src).not.toContain('api.microlink.io')
})

test('a given src wins over the url', () => {
  const { image } = renderLogo({
    url: 'https://vercel.com',
    src: 'https://cdn.example.com/logo.png'
  })
  expect(image.src).toBe('https://cdn.example.com/logo.png')
})

test('listens to the lazy loader, the only one that reports a failed load', () => {
  const { image } = renderLogo({ url: 'https://vercel.com' })
  expect(image.onLazyError).toBeTypeOf('function')
})

test('a url that does not parse shows the globe', () => {
  const { html, image } = renderLogo({ url: 'not a url' })
  expect(image).toBeUndefined()
  expect(html).toContain('aria-hidden="true"')
})
