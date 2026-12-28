import React from 'react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import { useCatalogQuery } from '../../../../../src/components/pages/free/use-catalog-query'
import { navigateInPlace } from '../../../../../src/helpers/in-place-navigation'
import { mountInFakeDom } from '../../../../utils/fake-dom'

const page = vi.hoisted(() => ({ search: '' }))

vi.mock('@gatsbyjs/reach-router', async importOriginal => ({
  ...(await importOriginal()),
  useLocation: () => ({ pathname: '/free', search: page.search })
}))

vi.mock('helpers/in-place-navigation', () => ({ navigateInPlace: vi.fn() }))

let catalog
let frames
let browser
let scrollIntoView

const Probe = () => {
  catalog = useCatalogQuery()
  return null
}

const rowElement = (...tops) => ({
  getBoundingClientRect: () => ({ top: tops.shift() })
})

const mount = async search => {
  page.search = search
  const dom = await mountInFakeDom(<Probe />, { window: browser })
  dom.document.getElementById = vi.fn(id =>
    id === 'api-markdown' ? { parentElement: { scrollIntoView } } : null
  )
  return dom
}

const goTo = async (dom, search) => {
  page.search = search
  await dom.rerender(<Probe key={undefined} />)
}

const paint = () => frames.splice(0).forEach(frame => frame?.())

beforeEach(() => {
  frames = []
  scrollIntoView = vi.fn()
  browser = {
    scrollBy: vi.fn(),
    requestAnimationFrame: vi.fn(frame => frames.push(frame)),
    cancelAnimationFrame: vi.fn(id => {
      frames[id - 1] = null
    })
  }
  navigateInPlace.mockClear()
})

afterEach(() => vi.unstubAllGlobals())

describe('the free API list in the URL', () => {
  test('reads the group and the open API', async () => {
    await mount('?group=content&api=markdown')
    expect(catalog.groupId).toBe('content')
    expect(catalog.openApi).toBe('markdown')
  })

  test('opens a row and keeps the other parameters', async () => {
    await mount('?utm_source=x')
    catalog.toggleApi('markdown', rowElement(10))
    expect(navigateInPlace).toHaveBeenCalledWith({
      utm_source: 'x',
      api: 'markdown'
    })
  })

  test('closes the open row', async () => {
    await mount('?group=content&api=markdown')
    catalog.toggleApi('markdown', rowElement(10))
    expect(navigateInPlace).toHaveBeenCalledWith({ group: 'content' })
  })

  test('picking a group closes the open row', async () => {
    await mount('?api=markdown')
    catalog.selectGroup('data')
    expect(navigateInPlace).toHaveBeenCalledWith({ group: 'data' })
  })

  test('picking every API drops the group', async () => {
    await mount('?group=data')
    catalog.selectGroup('all')
    expect(navigateInPlace).toHaveBeenCalledWith({})
  })

  test('keeps the clicked row where it was when another row closes', async () => {
    const dom = await mount('?api=screenshot')
    catalog.toggleApi('markdown', rowElement(300, 100))
    await goTo(dom, '?api=markdown')
    expect(browser.scrollBy).toHaveBeenCalledExactlyOnceWith(0, -200)
  })

  test('leaves the scroll alone when the URL changes without a click', async () => {
    const dom = await mount('?api=screenshot')
    catalog.toggleApi('markdown', rowElement(300, 100))
    await goTo(dom, '?api=markdown')
    await goTo(dom, '?api=screenshot')
    expect(browser.scrollBy).toHaveBeenCalledOnce()
  })

  test('scrolls a linked API into view, once', async () => {
    const dom = await mount('?api=markdown')
    paint()
    await goTo(dom, '?api=pdf')
    await goTo(dom, '?api=markdown')
    paint()
    expect(scrollIntoView).toHaveBeenCalledOnce()
  })

  test('does not scroll to a row the visitor opens', async () => {
    const dom = await mount('')
    await goTo(dom, '?api=markdown')
    paint()
    expect(browser.requestAnimationFrame).not.toHaveBeenCalled()
  })

  test('ignores a linked API that is not on the page', async () => {
    await mount('?api=nope')
    expect(paint).not.toThrow()
  })

  test('cancels the pending scroll on leaving', async () => {
    const dom = await mount('?api=markdown')
    await dom.unmount()
    paint()
    expect(scrollIntoView).not.toHaveBeenCalled()
  })
})
