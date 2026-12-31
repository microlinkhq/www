// @vitest-environment happy-dom
import React from 'react'
import { expect, test } from 'vitest'

import { Since } from '../../../../src/components/markdown/Since'
import { buildThenVisit } from '../../../utils/build-then-visit'

const page = (
  <p>
    <Since from='2018' /> years ago
  </p>
)

test('a page built last year hydrates without an error and counts the new year', async () => {
  const visit = await buildThenVisit(page, {
    builtAt: '2026-12-15T12:00:00Z',
    visitedAt: '2027-01-15T12:00:00Z'
  })

  expect(visit).toEqual({
    served: '8 years ago',
    shown: '9 years ago',
    errors: []
  })
})

test('a visitor west of UTC counts the same years as the served page', async () => {
  const visit = await buildThenVisit(page, {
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
