import { useCallback, useEffect, useRef } from 'react'

const INTRO_DELAY_PER_LANE = 800
const ANNOUNCE_MS = 1800
const PLAYBACK_PACE = { sumDelay: 1500, reorderHold: 2000 }
const JUMP_PACE = { sumDelay: 2300, reorderHold: 2600 }

export const useRaceSchedule = ({
  benchmarkData,
  ALPHABETICAL_SERVICES,
  getColdDuration,
  initCumulativeTimes,
  getRankedOrder,
  getCumulativeAtStep,
  phase,
  setPhase,
  setIntroHighlight,
  setStep,
  setActiveStep,
  setModeIndex,
  setDisplayedCumulative,
  setRankedOrder,
  setLeaderboardEntered,
  setIsReordering,
  setIsSumming,
  setIsAnnouncing,
  setAnnouncingUrl,
  cumulativeTimesRef,
  rankedOrderRef,
  stepRef,
  modeTimerRef,
  hasAutoStarted
}) => {
  const introTimerRef = useRef(null)
  const pendingTimers = useRef([])

  const schedule = useCallback((fn, ms) => {
    const id = setTimeout(fn, ms)
    pendingTimers.current.push(id)
    return id
  }, [])

  const clearPending = useCallback(() => {
    pendingTimers.current.forEach(clearTimeout)
    pendingTimers.current = []
  }, [])

  const announce = useCallback(
    (step, onAnnounced) => {
      setActiveStep(step)
      setAnnouncingUrl(benchmarkData.testUrls[step]?.url)
      setIsAnnouncing(true)

      schedule(() => {
        setIsAnnouncing(false)
        setAnnouncingUrl(null)
        setStep(step)
        onAnnounced()
      }, ANNOUNCE_MS)
    },
    [schedule]
  )

  const sumAndRank = useCallback(
    (currentStep, totals, { sumDelay, reorderHold }) => {
      cumulativeTimesRef.current = totals

      const advance = () => {
        setIsReordering(false)
        const nextStep = currentStep + 1
        if (nextStep >= benchmarkData.testUrls.length) {
          setPhase('finished')
        } else {
          stepRef.current = nextStep
          announce(nextStep, playNextStep)
        }
      }

      schedule(() => {
        setIsSumming(true)
        setDisplayedCumulative(totals)

        schedule(() => {
          setIsSumming(false)
          const newOrder = getRankedOrder(totals)
          const orderChanged = newOrder.some(
            (k, i) => k !== rankedOrderRef.current[i]
          )

          if (orderChanged) {
            schedule(() => {
              setIsReordering(true)
              setRankedOrder(newOrder)
              rankedOrderRef.current = newOrder
              schedule(advance, reorderHold)
            }, 1000)
          } else {
            setRankedOrder(newOrder)
            rankedOrderRef.current = newOrder
            schedule(advance, 500)
          }
        }, 1000)
      }, sumDelay)
    },
    [schedule, announce]
  )

  const playNextStep = useCallback(() => {
    const currentStep = stepRef.current
    const url = benchmarkData.testUrls[currentStep]?.url

    const prev = cumulativeTimesRef.current
    const next = { ...prev }
    ALPHABETICAL_SERVICES.forEach(key => {
      next[key] = prev[key] + getColdDuration(key, url)
    })

    sumAndRank(currentStep, next, PLAYBACK_PACE)
  }, [sumAndRank])

  const jumpToStep = useCallback(
    targetStep => {
      clearPending()
      setIsReordering(false)
      setIsSumming(false)

      const prevCum =
        targetStep > 0
          ? getCumulativeAtStep(targetStep - 1)
          : initCumulativeTimes()
      const order =
        targetStep > 0 ? getRankedOrder(prevCum) : ALPHABETICAL_SERVICES

      stepRef.current = targetStep
      cumulativeTimesRef.current = prevCum
      setDisplayedCumulative(prevCum)
      setRankedOrder(order)
      rankedOrderRef.current = order

      announce(targetStep, () =>
        sumAndRank(targetStep, getCumulativeAtStep(targetStep), JUMP_PACE)
      )
    },
    [clearPending, announce, sumAndRank]
  )

  const startRace = useCallback(() => {
    clearPending()
    stepRef.current = 0
    setStep(-1)
    setActiveStep(0)
    const fresh = initCumulativeTimes()
    cumulativeTimesRef.current = fresh
    setDisplayedCumulative(fresh)
    setRankedOrder(ALPHABETICAL_SERVICES)
    rankedOrderRef.current = ALPHABETICAL_SERVICES
    setIsReordering(false)
    setIsSumming(false)
    setIsAnnouncing(false)
    setAnnouncingUrl(null)
    setLeaderboardEntered(false)
    setPhase('racing')
    setModeIndex(0)
    if (modeTimerRef.current) {
      clearTimeout(modeTimerRef.current)
      modeTimerRef.current = null
    }
    schedule(() => announce(stepRef.current, playNextStep), 0)
  }, [clearPending, schedule, announce, playNextStep])

  const startIntro = useCallback(() => {
    if (hasAutoStarted.current) return
    hasAutoStarted.current = true
    setPhase('intro')
    setIntroHighlight(-1)

    const lastIndex = ALPHABETICAL_SERVICES.length - 1
    let i = 0
    introTimerRef.current = setInterval(() => {
      if (i <= lastIndex) {
        setIntroHighlight(i)
        i++
      } else {
        clearInterval(introTimerRef.current)
        introTimerRef.current = null
        setIntroHighlight(lastIndex + 1)
        schedule(startRace, 1000)
      }
    }, INTRO_DELAY_PER_LANE)
  }, [schedule, startRace])

  const replay = useCallback(() => {
    if (phase === 'racing') return
    startRace()
  }, [phase, startRace])

  useEffect(() => {
    return () => {
      clearInterval(introTimerRef.current)
      clearPending()
    }
  }, [clearPending])

  return { jumpToStep, startIntro, replay }
}
