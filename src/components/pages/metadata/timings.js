import React from 'react'
import { LiveTimings } from 'components/patterns/Timings/LiveTimings'
import { METADATA_BAND } from './shared'

export const Timings = props => (
  <LiveTimings
    accent={METADATA_BAND}
    outcome='Get the metadata back'
    {...props}
  />
)
