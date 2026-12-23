import React from 'react'
import { expect, test } from 'vitest'

import Capabilities from '../../../../../src/components/pages/pricing/capabilities'
import { renderStyles } from '../../../../utils/render-styles'

test('every pricing capability links its documentation', () => {
  const { html } = renderStyles(<Capabilities />, { url: '/pricing' })
  const links = [...html.matchAll(/href="([^"]*)"/g)].map(([, href]) => href)
  expect(links).toEqual([
    '/features/ttl',
    '/features/headers',
    '/features/proxy',
    '/features/adblock',
    '/features/automation',
    '/docs/api/parameters/screenshot/animated'
  ])
})
