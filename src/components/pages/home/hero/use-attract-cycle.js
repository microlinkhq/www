import { isMobileMenuOpen, subscribeMobileMenuOpen } from 'helpers/mobile-menu'
import { prefersReducedMotion } from 'helpers/reduced-motion'
import { useEffect } from 'react'

import { readSharedState } from './share-state'

const INITIAL_PAUSE_MS = 2400
const TYPED_PAUSE_MS = 2600
const RESUME_DELAY_MS = 600

export const useAttractCycle = ({
  cycle,
  pauseMs,
  anim,
  sectionRef,
  setDText,
  onTyped,
  onTypingChange
}) => {
  const initialPauseMs = pauseMs ?? INITIAL_PAUSE_MS
  const typedPauseMs = pauseMs ?? TYPED_PAUSE_MS
  useEffect(() => {
    if (readSharedState() || prefersReducedMotion()) {
      return undefined
    }
    const a = anim.current
    a.paused = false
    a.inView = true
    const apply = t => {
      a.text = t
      setDText(t)
    }
    const setPhase = phase => {
      a.phase = phase
      if (onTypingChange) onTypingChange(phase === 'typing')
    }
    const scheduleHold = ms => {
      a.holdUntil = Date.now() + ms
      a.holdLeft = ms
      a.timer = setTimeout(tick, ms)
    }
    const tick = () => {
      if (a.userTook || a.paused) return
      if (a.phase === 'pause') {
        setPhase('deleting')
        a.timer = setTimeout(tick, 50)
        return
      }
      if (a.phase === 'deleting') {
        if (a.text.length > 0) {
          apply(a.text.slice(0, -1))
          a.timer = setTimeout(tick, 28)
          return
        }
        a.ci = (a.ci + 1) % cycle.length
        setPhase('typing')
        a.timer = setTimeout(tick, 160)
        return
      }
      const target = cycle[a.ci]
      if (a.text.length < target.length) {
        apply(target.slice(0, a.text.length + 1))
        a.timer = setTimeout(tick, 48 + Math.random() * 40)
        return
      }
      setPhase('pause')
      onTyped(target)
      scheduleHold(typedPauseMs)
    }
    const syncActivity = () => {
      const shouldPause = document.hidden || !a.inView || isMobileMenuOpen()
      if (shouldPause === a.paused) return
      a.paused = shouldPause
      clearTimeout(a.timer)
      if (shouldPause) {
        if (a.phase === 'pause') {
          a.holdLeft = Math.max(0, a.holdUntil - Date.now())
        }
      } else if (!a.userTook) {
        if (a.phase === 'pause') {
          scheduleHold(Math.max(RESUME_DELAY_MS, a.holdLeft ?? RESUME_DELAY_MS))
        } else {
          a.timer = setTimeout(tick, RESUME_DELAY_MS)
        }
      }
    }
    document.addEventListener('visibilitychange', syncActivity)
    const unsubscribeMenu = subscribeMobileMenuOpen(syncActivity)
    let observer
    if (window.IntersectionObserver && sectionRef.current) {
      observer = new window.IntersectionObserver(([entry]) => {
        a.inView = entry.isIntersecting
        syncActivity()
      })
      observer.observe(sectionRef.current)
    }
    scheduleHold(initialPauseMs)
    return () => {
      clearTimeout(a.timer)
      document.removeEventListener('visibilitychange', syncActivity)
      unsubscribeMenu()
      if (observer) observer.disconnect()
    }
  }, [
    cycle,
    initialPauseMs,
    typedPauseMs,
    anim,
    sectionRef,
    setDText,
    onTyped,
    onTypingChange
  ])
}
