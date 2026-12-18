import React from 'react'
import styled from 'styled-components'

import { clamp } from './color'
import { MAX_LAYERS, MAX_STOPS } from './shaders'
import { useAurora } from './use-aurora'

const Canvas = styled.canvas`
  display: block;
  width: 100%;
  height: 100%;
`

export const Aurora = ({
  colorStops = ['#5227FF', '#7cff67', '#5227FF'],
  amplitude = 1,
  blend = 0.5,
  speed = 1,
  time,
  height = 0.45,
  scale = 1,
  glow = 0.6,
  brightness = 1,
  layers = 1,
  direction = 'top',
  mouseInteraction = true,
  intro = true,
  opacity = 1,
  lightMode = false,
  paused = false,
  dpr,
  className
}) => {
  const stops = (Array.isArray(colorStops) ? colorStops : [])
    .filter(Boolean)
    .map(String)
    .slice(0, MAX_STOPS)
  const settings = {
    stops:
      stops.length >= 2
        ? stops
        : stops.length === 1
          ? [stops[0], stops[0]]
          : ['#5227FF', '#7cff67'],
    amplitude: Math.max(0, amplitude),
    blend: clamp(blend, 0, 1),
    speed,
    time,
    height: clamp(height, 0, 1),
    scale: Math.max(0.1, scale),
    glow: Math.max(0, glow),
    brightness: Math.max(0, brightness),
    layers: clamp(Math.round(layers), 1, MAX_LAYERS),
    flip: direction === 'bottom' ? 1 : 0,
    mouseInteraction,
    intro,
    opacity: clamp(opacity, 0, 1),
    lightMode,
    paused,
    dpr
  }
  const { containerRef, canvasRef } = useAurora(settings)

  return (
    <div ref={containerRef} className={className} aria-hidden='true'>
      <Canvas ref={canvasRef} />
    </div>
  )
}
