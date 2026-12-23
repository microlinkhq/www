import React from 'react'
import { afterEach, expect, test, vi } from 'vitest'

import { ResultTile } from '../../../../../src/components/pages/home/result-list'
import { mountInFakeDom } from '../../../../utils/fake-dom'

afterEach(() => vi.unstubAllGlobals())

test('a thumbnail that fails to load becomes the initial of its title', async () => {
  const page = await mountInFakeDom(
    <ResultTile src='https://example.com/gone.png' title='cafe Central' />
  )
  const image = page.all(node => node.nodeName === 'IMG')[0]
  expect(page.text()).toBe('')

  await page.fireError(image)

  expect(page.all(node => node.nodeName === 'IMG')).toEqual([])
  expect(page.text()).toBe('C')
  await page.unmount()
})
