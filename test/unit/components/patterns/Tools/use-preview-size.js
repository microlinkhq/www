import React from 'react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import { usePreviewSize } from '../../../../../src/components/patterns/Tools/use-preview-size'
import { mountInFakeDom } from '../../../../utils/fake-dom'

const CARD_WIDTH = 1000
const VIEWPORT = { viewportWidth: 1280, viewportHeight: 720 }

describe('usePreviewSize', () => {
  let observed
  let size
  let page

  const Probe = props => {
    size = usePreviewSize({
      maxPreviewHeight: 600,
      showNerdStats: false,
      ...VIEWPORT,
      ...props
    })
    return (
      <div ref={size.viewportCardRef}>
        <div ref={size.scrollAreaRef} />
      </div>
    )
  }

  const mount = async props => {
    page = await mountInFakeDom(<Probe {...props} />, {
      enhance: node => {
        node.offsetWidth = CARD_WIDTH
      }
    })
  }

  beforeEach(() => {
    observed = new Set()
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe (node) {
          this.node = node
          observed.add(node)
        }

        disconnect () {
          observed.delete(this.node)
        }
      }
    )
  })

  afterEach(async () => {
    await page?.unmount()
    page = undefined
    vi.unstubAllGlobals()
  })

  test('fits the preview inside the card, keeping the aspect ratio', async () => {
    await mount({ viewportWidth: 1920, viewportHeight: 1080 })
    expect(size.maxWidth).toBe(968)
    expect(size.maxHeight).toBe(544.5)
    expect(size.containerHeight).toBe(576.5)
  })

  test('never draws a small viewport wider than two thirds of it', async () => {
    await mount({ viewportWidth: 600, viewportHeight: 300 })
    expect(size.maxWidth).toBe(400)
  })

  test('caps a tall viewport at the maximum height', async () => {
    await mount({ viewportWidth: 390, viewportHeight: 1600 })
    expect(size.maxHeight).toBe(600)
  })

  test('uses the maximum height when the viewport has none', async () => {
    await mount({ viewportHeight: null })
    expect(size.maxHeight).toBe(600)
  })

  test('stops watching the card when it unmounts', async () => {
    await mount()
    expect(observed.size).toBe(1)
    await page.unmount()
    page = undefined
    expect(observed.size).toBe(0)
  })

  test('scrolls to the top only when the stats open', async () => {
    await mount()
    const scrollArea = size.scrollAreaRef.current
    const render = showNerdStats =>
      page.rerender(<Probe showNerdStats={showNerdStats} />)

    scrollArea.scrollTop = 200
    await render(true)
    expect(scrollArea.scrollTop).toBe(0)

    scrollArea.scrollTop = 200
    await render(false)
    expect(scrollArea.scrollTop).toBe(200)
  })
})
