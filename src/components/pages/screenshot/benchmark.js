import React from 'react'
import { SpeedBand } from 'components/patterns/SpeedBand'
import { fieldClaims } from 'components/patterns/SpeedSection/claims'
import { SCREENSHOT_API_BENCHMARK } from 'components/patterns/SpeedSection/screenshot-api-benchmark'

const SPEED = fieldClaims(SCREENSHOT_API_BENCHMARK)

export const Benchmark = () => (
  <SpeedBand
    id='benchmark'
    title='The fastest screenshot API'
    subtitle={<>{SPEED.runnerUp.ratio}× faster than the next&nbsp;fastest</>}
    href='/benchmarks/screenshot-api'
    linkLabel='See the benchmarks'
  >
    Average cold capture across {SPEED.urls} real-world URLs, no cache:{' '}
    {SPEED.microlinkAverage} for Microlink, {SPEED.runnerUp.average} for{' '}
    {SPEED.runnerUp.name}, {SPEED.slowest.average} for {SPEED.slowest.name}.
    <br />
    Tested against {SPEED.competitors} screenshot APIs in {SPEED.run}.
  </SpeedBand>
)
