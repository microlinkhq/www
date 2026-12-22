import React from 'react'
import { SpeedBand } from 'components/patterns/SpeedBand'
import { METADATA_BAND } from './shared'

export const Benchmark = () => (
  <SpeedBand
    id='benchmark'
    accent={METADATA_BAND}
    title='The most complete website metadata API'
    subtitle='built for production workloads'
    href='/docs/guides/metadata'
    linkLabel='Read the metadata guides'
  >
    Six metadata sources merged into one JSON response.
    <br />
    From Open Graph to JSON-LD, Microlink extracts the full picture in a single
    round-trip. No brittle scrapers, no partial results.
  </SpeedBand>
)
