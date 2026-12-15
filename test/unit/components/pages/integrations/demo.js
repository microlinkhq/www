import React from 'react'
import { afterEach, describe, expect, test, vi } from 'vitest'

import { DemoVideo } from '../../../../../src/components/pages/integrations/demo'
import { DEMO_VIDEO_URL } from '../../../../../src/components/pages/integrations/constants'
import { REDUCED_MOTION_QUERY } from '../../../../../src/helpers/reduced-motion'
import { mountInFakeDom } from '../../../../utils/fake-dom'

const mountVideo = async reduced => {
  const dom = await mountInFakeDom(<DemoVideo />, {
    window: {
      matchMedia: query => ({
        matches: reduced && query === REDUCED_MOTION_QUERY
      })
    }
  })
  const video = dom.all(node => node.nodeName === 'VIDEO')[0]
  return { video, props: dom.props(video) }
}

describe('integrations demo video', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  test('plays on its own, without controls, for most visitors', async () => {
    const { video, props } = await mountVideo(false)
    expect(props.src).toBe(DEMO_VIDEO_URL)
    expect(video.paused).toBeUndefined()
    expect(props.autoPlay).toBe(true)
    expect(props.controls).toBe(false)
  })

  test('holds still and hands over controls under reduced motion', async () => {
    const { video, props } = await mountVideo(true)
    expect(video.paused).toBe(true)
    expect(props.autoPlay).toBe(false)
    expect(props.controls).toBe(true)
  })
})
