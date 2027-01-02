import { parse } from '@microlink/prompt'
import { useIsomorphicLayoutEffect } from 'components/hook/use-isomorphic-layout-effect'
import heroDemoRequests from 'components/pages/home/hero-demo-requests'
import { trackEvent } from 'helpers/gtag'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

import {
  CYCLE,
  DEFAULT_URLS,
  PROMPTS,
  demoPick,
  derive,
  isBundledDemoUrl
} from './constants'
import { scrollCaretIntoView } from './composer'
import { INITIAL_REQ, INITIAL_SNAPSHOT, loadingReq } from './requests'
import { isRunResult, trackRun } from './run-event'
import { readSharedState, writeSharedState } from './share-state'
import { useSwapVeil } from './use-swap-veil'
import { useAttractCycle } from './use-attract-cycle'
import { prefersReducedMotion } from 'helpers/reduced-motion'
import { usePrecacheDemos } from './use-precache-demos'
import { nextMenuItem } from './menu-navigation'
import { useMenuBehavior } from './use-menu-behavior'
import {
  cancelInFlight,
  invalidateCyclingRequest,
  settleCancelledRequest,
  trackRequestUpdate,
  useRunRequest
} from './use-run-request'
import { historyDirection, useRunHistory } from './use-run-history'

const { shortUrl } = heroDemoRequests

const REMOVE_URL_BUTTON = '[data-prompt-remove]'
const URL_ACTION = 'screenshot'
const PICK_KEYSTROKE_MS = 22

const initialRequest = cycle => {
  if (cycle === CYCLE) return { req: INITIAL_REQ, snapshot: INITIAL_SNAPSHOT }
  const snapshot = derive(cycle[0])
  return { req: loadingReq(snapshot), snapshot }
}

export const useHeroDemo = ({
  cycle = CYCLE,
  pauseMs,
  typePicks = false
} = {}) => {
  const [initial] = useState(() => initialRequest(cycle))
  const [dText, setDText] = useState(cycle[0])
  const [dTab, setDTab] = useState('output')
  const [dVert, setDVert] = useState(null)
  const [menuState, setMenuState] = useState(null)
  const [req, setReq] = useState(initial.req)
  const reqId = useRef(0)
  const visitorRunSource = useRef(null)
  const trackReq = useCallback(
    update => {
      if (visitorRunSource.current && isRunResult(update)) {
        trackRun(update, visitorRunSource.current)
        visitorRunSource.current = null
      }
      setReq(current => trackRequestUpdate(current, update))
    },
    [visitorRunSource]
  )
  const releaseLoading = () => trackReq(settleCancelledRequest)
  const anim = useRef({
    ci: 0,
    phase: 'pause',
    userTook: false,
    timer: null,
    text: cycle[0]
  })
  const chipRef = useRef(null)
  const editorRef = useRef(null)
  const removingUrl = useRef(false)
  const revealPromptStart = useRef(false)
  const menuRef = useRef(null)
  const menuTimer = useRef(null)
  const menuRaf = useRef(null)
  const pickTimer = useRef(null)
  const [isFocused, setIsFocused] = useState(false)
  const [autoTyping, setAutoTyping] = useState(false)
  const sectionRef = useRef(null)

  const stopTyping = () => {
    const nextId = invalidateCyclingRequest(
      anim.current.userTook,
      reqId.current
    )
    if (nextId !== reqId.current) releaseLoading()
    reqId.current = nextId
    anim.current.userTook = true
    setAutoTyping(false)
    clearTimeout(anim.current.timer)
    clearTimeout(pickTimer.current)
  }

  const takeOver = text => {
    stopTyping()
    anim.current.text = text
    setDText(text)
  }

  const openMenu = () => {
    clearTimeout(menuTimer.current)
    setMenuState('pre')
    menuRaf.current = window.requestAnimationFrame(() => {
      menuRaf.current = window.requestAnimationFrame(() => setMenuState('open'))
    })
  }

  const closeMenu = useCallback(() => {
    clearTimeout(menuTimer.current)
    window.cancelAnimationFrame(menuRaf.current)
    setMenuState(s => (s ? 'closing' : s))
    menuTimer.current = setTimeout(() => setMenuState(null), 150)
  }, [menuTimer, menuRaf, setMenuState])

  const menuVisible = menuState === 'open' || menuState === 'pre'

  const toggleMenu = () => {
    if (menuVisible) closeMenu()
    else openMenu()
  }

  const runRequest = useRunRequest({ reqId, setReq: trackReq })
  const runHistory = useRunHistory({ q: cycle[0], product: null })
  const resetHistory = runHistory.reset

  const { veiled, veilSwap } = useSwapVeil()

  const showTypedPrompt = useCallback(
    text =>
      veilSwap(() => {
        if (!anim.current.userTook) runRequest(derive(text))
      }),
    [veilSwap, anim, runRequest]
  )

  usePrecacheDemos(cycle)

  useAttractCycle({
    cycle,
    pauseMs,
    anim,
    sectionRef,
    setDText,
    onTyped: showTypedPrompt,
    onTypingChange: setAutoTyping
  })

  const outputStale = veiled && !anim.current.userTook

  useMenuBehavior({ menuState, chipRef, menuRef, closeMenu })

  useEffect(() => {
    const shared = readSharedState()
    if (shared) {
      takeOver(shared.q)
      setDVert(shared.product)
      resetHistory(shared.q, shared.product)
      runRequest(derive(shared.q, shared.product))
    } else if (initial.req.status !== 'success') {
      runRequest(initial.snapshot)
    }
  }, [runRequest, resetHistory, initial])

  const D = useMemo(() => derive(dText, dVert), [dText, dVert])
  const canRun = dText.trim().length > 0 && req.status !== 'loading'

  const prompt = useMemo(
    () => parse(dText, { action: D.vertical }),
    [dText, D.vertical]
  )

  const handleRun = () => {
    if (!canRun) return
    trackEvent('hero run request', { product: D.vertical, source: 'input' })
    stopTyping()
    closeMenu()
    writeSharedState(dText, dVert)
    runHistory.visit(dText, dVert)
    visitorRunSource.current = 'input'
    runRequest(derive(dText, dVert))
  }

  const navigate = offset => {
    const entry = runHistory.step(offset)
    if (!entry) return
    trackEvent('hero navigate history', {
      direction: historyDirection(offset)
    })
    stopTyping()
    closeMenu()
    visitorRunSource.current = null
    takeOver(entry.q)
    setDVert(entry.product)
    writeSharedState(entry.q, entry.product)
    runRequest(derive(entry.q, entry.product))
  }

  const onEditorClick = e => {
    removingUrl.current = Boolean(e.target.closest(REMOVE_URL_BUTTON))
  }

  const onUrlRemoved = text => {
    removingUrl.current = false
    takeOver(text)
    writeSharedState(text, dVert)
  }

  const onPromptTyped = text => {
    visitorRunSource.current = null
    reqId.current = cancelInFlight(reqId.current)
    releaseLoading()
    takeOver(text)
    setDVert(null)
    closeMenu()
  }

  const onPromptChange = text =>
    removingUrl.current ? onUrlRemoved(text) : onPromptTyped(text)

  const onEditorFocus = () => {
    if (!anim.current.userTook) {
      const target = cycle[anim.current.ci]
      const needsRequest = req.D.prompt !== target || req.status === 'loading'
      takeOver(target)
      if (needsRequest) runRequest(derive(target))
    } else {
      stopTyping()
    }
    setIsFocused(true)
  }

  useIsomorphicLayoutEffect(() => {
    if (isFocused) return
    if (revealPromptStart.current) {
      revealPromptStart.current = false
      if (editorRef.current) editorRef.current.scrollLeft = 0
      return
    }
    scrollCaretIntoView(editorRef.current)
  }, [dText, isFocused])

  const typedUrl = () => {
    const { raw, url } = parse(dText, { action: URL_ACTION })
    return raw && !isBundledDemoUrl(url, D.vertical) ? raw : null
  }

  useEffect(() => () => clearTimeout(pickTimer.current), [pickTimer])

  const typePick = (text, onTyped) => {
    stopTyping()
    reqId.current = cancelInFlight(reqId.current)
    releaseLoading()
    setAutoTyping(true)
    const typeNext = typedLength => {
      const typed = text.slice(0, typedLength)
      anim.current.text = typed
      setDText(typed)
      if (typedLength >= text.length) {
        setAutoTyping(false)
        return onTyped()
      }
      pickTimer.current = setTimeout(
        () => typeNext(typedLength + 1),
        PICK_KEYSTROKE_MS
      )
    }
    typeNext(1)
  }

  const applyPick = (text, vertical) => {
    if (!typePicks || prefersReducedMotion()) return runPick(text, vertical)
    setDVert(vertical)
    typePick(text, () => runPick(text, vertical))
  }

  const runPick = (text, vertical) => {
    if (text !== dText) revealPromptStart.current = true
    else if (editorRef.current) editorRef.current.scrollLeft = 0
    takeOver(text)
    setDVert(vertical)
    closeMenu()
    if (chipRef.current) chipRef.current.focus()
    writeSharedState(text, vertical)
    runHistory.visit(text, vertical)
    visitorRunSource.current = 'menu'
    runRequest(derive(text, vertical))
  }

  const pickVertical = k => {
    trackEvent('hero run request', { product: k, source: 'menu' })
    const template = PROMPTS[k] || ''
    const url = typedUrl() || (k !== 'search' && shortUrl(DEFAULT_URLS[k]))
    applyPick(url ? `${template} of ${url}` : template, k)
  }

  const pickExample = ({ prompt: text, vertical, provider }) => {
    trackEvent('hero run request', {
      product: vertical,
      ...(provider && { provider }),
      source: 'menu'
    })
    applyPick(text, vertical)
  }

  const pickProvider = ({ key, demo }) => {
    const { prompt: text, vertical } = demoPick(demo)
    pickExample({ prompt: text, vertical, provider: key })
  }

  const onMenuKeyDown = e => {
    const items = menuRef.current
      ? Array.from(menuRef.current.querySelectorAll('[data-menuitem]'))
      : []
    const next = nextMenuItem(items, document.activeElement, e.key)
    if (!next) return
    e.preventDefault()
    next.focus()
  }

  return {
    sectionRef,
    tab: dTab,
    setTab: setDTab,
    req,
    stale: outputStale,
    composer: {
      editorRef,
      chipRef,
      menuRef,
      prompt,
      dText,
      D,
      menuState,
      menuVisible,
      req,
      canRun,
      autoTyping,
      onPromptChange,
      onEditorClick,
      onEditorFocus,
      setIsFocused,
      handleRun,
      stopTyping,
      toggleMenu,
      onMenuKeyDown,
      pickExample,
      pickVertical,
      pickProvider,
      navIndex: runHistory.index,
      navStack: runHistory.entries,
      handleBack: () => navigate(-1),
      handleForward: () => navigate(1)
    }
  }
}
