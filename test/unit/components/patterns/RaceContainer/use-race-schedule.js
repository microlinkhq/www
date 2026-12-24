import { act, createElement } from 'react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import { useRaceSchedule } from '../../../../../src/components/patterns/RaceContainer/use-race-schedule'
import { createHeadlessRoot } from '../../../../utils/headless-root'

const TICK_MS = 100
const SERVICES = ['alpha', 'beta']
const COLD = { u1: { alpha: 200, beta: 100 }, u2: { alpha: 10, beta: 10 } }
const URLS = Object.keys(COLD)

const sum = step =>
  Object.fromEntries(
    SERVICES.map(key => [
      key,
      URLS.slice(0, step + 1).reduce((total, url) => total + COLD[url][key], 0)
    ])
  )

let root
let race
let screen

const show = name => value => {
  screen[name] = value
}

const Probe = () => {
  race = useRaceSchedule({
    benchmarkData: { testUrls: URLS.map(url => ({ url })) },
    ALPHABETICAL_SERVICES: SERVICES,
    getColdDuration: (key, url) => COLD[url][key],
    initCumulativeTimes: () => ({ alpha: 0, beta: 0 }),
    getRankedOrder: totals =>
      [...SERVICES].sort((a, b) => totals[a] - totals[b]),
    getCumulativeAtStep: sum,
    phase: 'finished',
    setPhase: show('phase'),
    setIntroHighlight: show('introHighlight'),
    setStep: show('step'),
    setActiveStep: show('activeStep'),
    setModeIndex: show('modeIndex'),
    setDisplayedCumulative: show('totals'),
    setRankedOrder: show('order'),
    setLeaderboardEntered: show('leaderboard'),
    setIsReordering: show('reordering'),
    setIsSumming: show('summing'),
    setIsAnnouncing: show('announcing'),
    setAnnouncingUrl: show('url'),
    cumulativeTimesRef: { current: {} },
    rankedOrderRef: { current: SERVICES },
    stepRef: { current: 0 },
    modeTimerRef: { current: null },
    hasAutoStarted: { current: false }
  })
  return null
}

const record = async (start, duration) => {
  const frames = []
  let previous = {}
  const capture = time => {
    const changes = Object.fromEntries(
      Object.entries(screen).filter(
        ([key, value]) =>
          JSON.stringify(value) !== JSON.stringify(previous[key])
      )
    )
    if (Object.keys(changes).length) frames.push([time, changes])
    previous = { ...screen }
  }
  await act(async () => start())
  capture(0)
  for (let time = TICK_MS; time <= duration; time += TICK_MS) {
    await act(async () => vi.advanceTimersByTimeAsync(TICK_MS))
    capture(time)
  }
  return frames
}

const RUN_MS = 20000

beforeEach(async () => {
  vi.useFakeTimers()
  screen = {}
  root = createHeadlessRoot()
  await act(async () => root.render(createElement(Probe)))
})

afterEach(async () => {
  await act(async () => root.unmount())
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('race schedule', () => {
  test('a replay announces, sums and ranks every URL on its own beat', async () => {
    const frames = await record(() => race.replay(), RUN_MS)

    expect(frames).toEqual([
      [
        0,
        {
          step: -1,
          activeStep: 0,
          totals: { alpha: 0, beta: 0 },
          order: ['alpha', 'beta'],
          reordering: false,
          summing: false,
          announcing: false,
          url: null,
          leaderboard: false,
          phase: 'racing',
          modeIndex: 0
        }
      ],
      [100, { announcing: true, url: 'u1' }],
      [1800, { announcing: false, url: null, step: 0 }],
      [3300, { summing: true, totals: sum(0) }],
      [4300, { summing: false }],
      [5300, { reordering: true, order: ['beta', 'alpha'] }],
      [7300, { reordering: false, activeStep: 1, announcing: true, url: 'u2' }],
      [9100, { announcing: false, url: null, step: 1 }],
      [10600, { summing: true, totals: sum(1) }],
      [11600, { summing: false }],
      [12100, { phase: 'finished' }]
    ])
  })

  test('jumping to a URL holds its sum and its reorder longer', async () => {
    const frames = await record(() => race.jumpToStep(0), RUN_MS)

    expect(frames).toEqual([
      [
        0,
        {
          reordering: false,
          summing: false,
          activeStep: 0,
          totals: { alpha: 0, beta: 0 },
          order: ['alpha', 'beta'],
          url: 'u1',
          announcing: true
        }
      ],
      [1800, { announcing: false, url: null, step: 0 }],
      [4100, { summing: true, totals: sum(0) }],
      [5100, { summing: false }],
      [6100, { reordering: true, order: ['beta', 'alpha'] }],
      [8700, { reordering: false, activeStep: 1, announcing: true, url: 'u2' }],
      [10500, { announcing: false, url: null, step: 1 }],
      [12000, { summing: true, totals: sum(1) }],
      [13000, { summing: false }],
      [13500, { phase: 'finished' }]
    ])
  })

  test('jumping to the last URL ranks from the URLs before it', async () => {
    const frames = await record(() => race.jumpToStep(1), RUN_MS)

    expect(frames.at(0)).toEqual([
      0,
      {
        reordering: false,
        summing: false,
        activeStep: 1,
        totals: sum(0),
        order: ['beta', 'alpha'],
        url: 'u2',
        announcing: true
      }
    ])
    expect(frames.slice(1)).toEqual([
      [1800, { announcing: false, url: null, step: 1 }],
      [4100, { summing: true, totals: sum(1) }],
      [5100, { summing: false }],
      [5600, { phase: 'finished' }]
    ])
  })

  test('a jump cancels the run in flight', async () => {
    await act(async () => race.replay())
    await act(async () => vi.advanceTimersByTimeAsync(2000))
    const frames = await record(() => race.jumpToStep(1), RUN_MS)

    expect(frames.map(([time]) => time)).toEqual([0, 1800, 4100, 5100, 5600])
  })

  test('the intro lights each lane before the race starts', async () => {
    const frames = await record(() => race.startIntro(), 3500)

    expect(frames).toEqual([
      [0, { phase: 'intro', introHighlight: -1 }],
      [800, { introHighlight: 0 }],
      [1600, { introHighlight: 1 }],
      [2400, { introHighlight: 2 }],
      [3400, expect.objectContaining({ phase: 'racing', step: -1 })],
      [3500, { announcing: true, url: 'u1' }]
    ])
  })

  test.each([
    ['while the intro lights the lanes', () => race.startIntro(), 1000],
    ['between the intro and the first URL', () => race.startIntro(), 2500],
    ['as a replay starts', () => race.replay(), 0],
    ['in the middle of a race', () => race.replay(), 5000]
  ])('nothing runs after leaving %s', async (_, start, elapsed) => {
    await act(async () => start())
    if (elapsed) await act(async () => vi.advanceTimersByTimeAsync(elapsed))
    await act(async () => root.unmount())
    const screenOnLeave = { ...screen }

    await act(async () => vi.advanceTimersByTimeAsync(RUN_MS))

    expect(screen).toEqual(screenOnLeave)
    expect(vi.getTimerCount()).toBe(0)
  })
})
