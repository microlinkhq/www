// @vitest-environment happy-dom
import React, { act } from 'react'
import { hydrateRoot } from 'react-dom/client'
import { renderToString } from 'react-dom/server'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'

import { Since } from '../../../../src/components/markdown/Since'

const page = (
  <p>
    <Since from='2018' /> years ago
  </p>
)

const buildThenVisit = async ({ builtAt, visitedAt, visitorTimeZone }) => {
  vi.stubEnv('TZ', 'UTC')
  vi.setSystemTime(builtAt)
  const container = document.createElement('div')
  container.innerHTML = renderToString(page)
  const served = container.textContent

  vi.stubEnv('TZ', visitorTimeZone)
  vi.setSystemTime(visitedAt)
  const errors = []
  let root
  await act(async () => {
    root = hydrateRoot(container, page, {
      onRecoverableError: error => errors.push(error.message)
    })
  })
  const shown = container.textContent
  await act(async () => root.unmount())

  return { served, shown, errors }
}

beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  vi.useFakeTimers({ toFake: ['Date'] })
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
})

test('a page built last year hydrates without an error and counts the new year', async () => {
  const visit = await buildThenVisit({
    builtAt: '2026-12-15T12:00:00Z',
    visitedAt: '2027-01-15T12:00:00Z',
    visitorTimeZone: 'UTC'
  })

  expect(visit).toEqual({
    served: '8 years ago',
    shown: '9 years ago',
    errors: []
  })
})

test('a visitor west of UTC counts the same years as the served page', async () => {
  const visit = await buildThenVisit({
    builtAt: '2027-06-15T12:00:00Z',
    visitedAt: '2027-06-15T12:00:00Z',
    visitorTimeZone: 'America/New_York'
  })

  expect(visit).toEqual({
    served: '9 years ago',
    shown: '9 years ago',
    errors: []
  })
})
