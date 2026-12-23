import React from 'react'
import { LoadingOverlay as Overlay } from 'components/patterns/LoadingOverlay'

export const LoadingOverlay = ({ dim }) => (
  <Overlay dim={dim} label='Loading screenshot' />
)
