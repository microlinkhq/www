import { redirectTo } from '@gatsbyjs/reach-router'
import { createElement, Suspense } from 'react'
import { renderToPipeableStream, renderToString } from 'react-dom/server'
import { PassThrough } from 'stream'
import { text } from 'stream/consumers'
import { describe, expect, test } from 'vitest'

import { renderBody } from '../../../src/helpers/render-body'

const NUL = '\0'
const SEPARATE_NUL_RUNS = /\0[^\0]+\0/

const LEADING_TEXT = ['a'.repeat(600), 'b'.repeat(600), 'c'.repeat(600)]

const page = extraBytes =>
  createElement(
    'main',
    null,
    ...LEADING_TEXT,
    'd'.repeat(extraBytes),
    ...Array(240).fill('it’s 10\u00a0MB · more’s to come '),
    'the end'
  )

const renderAsReact = element =>
  new Promise((resolve, reject) => {
    const { pipe } = renderToPipeableStream(element, {
      onAllReady: () => text(pipe(new PassThrough())).then(resolve, reject),
      onError: reject
    })
  })

const pagesAcrossReactBuffer = Array.from({ length: 40 }, (_, extra) =>
  page(extra)
)

describe('renderBody', () => {
  test('React still sends bytes it did not write, so this helper is needed', async () => {
    const pages = await Promise.all(pagesAcrossReactBuffer.map(renderAsReact))

    expect(pages.some(html => SEPARATE_NUL_RUNS.test(html))).toBe(true)
  })

  test('keeps the text whole, with no stray bytes, across React’s buffer', async () => {
    const pages = await Promise.all(pagesAcrossReactBuffer.map(renderBody))
    const withoutTextMarkers = html => html.replaceAll('<!-- -->', '')

    expect(pages.map(withoutTextMarkers)).toEqual(
      pagesAcrossReactBuffer.map(renderToString).map(withoutTextMarkers)
    )
    expect(pages.filter(html => html.includes(NUL))).toEqual([])
  })

  const Broken = () => {
    throw new Error('broken page')
  }

  const Redirected = () => redirectTo('/elsewhere')

  const inBoundary = component =>
    createElement(Suspense, { fallback: 'loading' }, createElement(component))

  test.each([
    ['the page', createElement(Broken)],
    ['a part with a fallback', inBoundary(Broken)]
  ])('fails when %s fails', async (_, element) => {
    await expect(renderBody(element)).rejects.toThrow('broken page')
  })

  test.each([
    ['the page', createElement(Redirected)],
    ['a part with a fallback', inBoundary(Redirected)]
  ])(
    'fails on a redirect, which Gatsby can wait on forever, when %s redirects',
    async (_, element) => {
      await expect(renderBody(element)).rejects.toMatchObject({
        uri: '/elsewhere'
      })
    }
  )
})
