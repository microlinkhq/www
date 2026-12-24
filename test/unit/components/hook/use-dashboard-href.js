import { ServerLocation } from '@gatsbyjs/reach-router'
import React from 'react'
import { afterEach, expect, test, vi } from 'vitest'

import { useSignupHref } from '../../../../src/components/hook/use-dashboard-href'
import { mountInFakeDom } from '../../../utils/fake-dom'

afterEach(() => vi.unstubAllGlobals())

test('the href carries the current request volume from its first render', async () => {
  const seen = []
  const Probe = ({ requests }) => {
    const href = useSignupHref({ requests })
    seen.push([String(requests), new URL(href).searchParams.get('requests')])
    return <a href={href}>Sign up</a>
  }
  const page = await mountInFakeDom(<Probe requests={2000} />, {
    window: { location: { search: '?utm_source=news' } }
  })

  await page.rerender(<Probe requests={10000} />)

  for (const [asked, linked] of seen) expect(linked).toBe(asked)
  const [link] = page.all(node => node.nodeName === 'A')
  expect(link.attributes.href).toContain('utm_source=news')
  await page.unmount()
})

test('the query is read again after navigating to another page', async () => {
  const Probe = () => <a href={useSignupHref()}>Sign up</a>
  const at = url => (
    <ServerLocation url={url}>
      <Probe />
    </ServerLocation>
  )
  const location = { search: '?utm_source=news' }
  const page = await mountInFakeDom(at('/pdf'), { window: { location } })

  location.search = '?utm_source=ads'
  await page.rerender(at('/screenshot'))

  const [link] = page.all(node => node.nodeName === 'A')
  expect(link.attributes.href).toContain('utm_source=ads')
  await page.unmount()
})
