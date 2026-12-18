import React from 'react'
import styled from 'styled-components'

import { clamp } from './math'
import { useSilk } from './use-silk'

const Canvas = styled.canvas`
  display: block;
  width: 100%;
  height: 100%;
`

export const Silk = ({
  speed = 5,
  scale = 1,
  color = '#7B7481',
  sheenColor = '#ffffff',
  noiseIntensity = 1.5,
  rotation = 0,
  sheen = 0.5,
  depth = 0.5,
  glow = 0.3,
  ripple = 1,
  wave = 1,
  variation = 0,
  mouseInteraction = true,
  interactionStrength = 1,
  clickRipple = true,
  intro = true,
  fade = 0,
  lightMode = false,
  paused = false,
  dpr,
  className
}) => {
  const { containerRef, canvasRef } = useSilk({
    speed,
    scale,
    color: String(color),
    sheenColor: String(sheenColor),
    noiseIntensity: Math.max(0, noiseIntensity),
    rotation,
    sheen: Math.max(0, sheen),
    depth: clamp(depth, 0, 1),
    glow: Math.max(0, glow),
    ripple: Math.max(0, ripple),
    wave: Math.max(0, wave),
    variation,
    mouseInteraction,
    interactionStrength: Math.max(0, interactionStrength),
    clickRipple,
    intro,
    fade: clamp(fade, 0, 1),
    lightMode,
    paused,
    dpr
  })

  return (
    <div ref={containerRef} className={className} aria-hidden='true'>
      <Canvas ref={canvasRef} />
    </div>
  )
}
