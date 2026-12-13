import Container from 'components/elements/Container'
import Caption from 'components/patterns/Caption/Caption'
import LineBreak from 'components/elements/LineBreak'
import Overlay from 'components/pages/home/overlay'
import heroDemoRequests from 'components/pages/home/hero-demo-requests'
import { trackEvent } from 'helpers/gtag'
import { layout, timings, space, theme } from 'theme'
import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState
} from 'react'
import styled from 'styled-components'

import {
  CYCLE,
  DEFAULT_URLS,
  PROMPTS,
  demoPick,
  derive,
  parseLocal
} from './constants'
import {
  HeroComposer,
  getCaretOffset,
  readComposerText,
  scrollCaretIntoView,
  setCaretOffset
} from './composer'
import { AgentConnect } from './agent-connect'
import { HeroActions } from './actions'
import { HeroHeadline } from './headline'
import { fadeIn, reduceMotion } from './primitives'
import { promptSegments } from './prompt-segments'
import { riseIn } from 'helpers/rise-in'
import {
  INITIAL_REQ,
  INITIAL_SNAPSHOT,
  readSharedState,
  writeSharedState
} from './requests'
import { ResultPanel } from './result-panel'
import { useSwapVeil } from './use-swap-veil'
import { useAttractCycle } from './use-attract-cycle'
import { usePrecacheDemos } from './use-precache-demos'
import { getBrandHostname, useDomainBrand } from './use-domain-brand'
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

const { shortUrl, canonicalDemoUrl } = heroDemoRequests

const INITIAL_ENTRY = { q: CYCLE[0], product: null }

const useIsomorphicLayoutEffect =
  typeof window === 'undefined' ? useEffect : useLayoutEffect

const GUTTER_X = `clamp(${space[3]}, 4vw, 40px)`
const PADDING_BOTTOM = `clamp(${space[4]}, 5vw, ${space[5]})`

const Section = styled.section`
  -webkit-font-smoothing: antialiased;
  padding-right: ${GUTTER_X};
  padding-bottom: ${PADDING_BOTTOM};
  padding-left: ${GUTTER_X};
  ${theme({
    position: 'relative',
    fontFamily: 'sans',
    color: 'black'
  })};
`

const Content = styled(Container)`
  ${theme({
    position: 'relative',
    zIndex: 1,
    maxWidth: '1080px',
    alignItems: 'center',
    textAlign: 'center',
    p: 0
  })};

  & > * {
    animation: ${riseIn} 440ms ${timings.short} 45ms both;
  }
  & > *:nth-child(2) {
    animation-delay: 90ms;
  }
  & > *:nth-child(3) {
    animation-delay: 135ms;
  }
  & > *:nth-child(4) {
    animation-delay: 180ms;
  }
  & > *:nth-child(5) {
    animation-delay: 225ms;
  }
  & > *:nth-child(6) {
    animation-delay: 270ms;
  }
  & > *:nth-child(7) {
    animation-delay: 315ms;
  }

  ${reduceMotion} {
    & > * {
      animation-name: ${fadeIn};
    }
  }
`

const Hero = () => {
  const [dText, setDText] = useState(CYCLE[0])
  const [dTab, setDTab] = useState('output')
  const [dVert, setDVert] = useState(null)
  const [menuState, setMenuState] = useState(null)
  const [req, setReq] = useState(INITIAL_REQ)
  const reqId = useRef(0)
  const trackReq = useCallback(update => {
    setReq(current => trackRequestUpdate(current, update))
  }, [])
  const releaseLoading = () => trackReq(settleCancelledRequest)
  const anim = useRef({
    ci: 0,
    phase: 'pause',
    userTook: false,
    timer: null,
    text: CYCLE[0]
  })
  const chipRef = useRef(null)
  const editorRef = useRef(null)
  const pendingCaret = useRef(null)
  const revealPromptStart = useRef(false)
  const menuRef = useRef(null)
  const menuTimer = useRef(null)
  const menuRaf = useRef(null)
  const [isFocused, setIsFocused] = useState(false)
  const sectionRef = useRef(null)

  const stopTyping = () => {
    const nextId = invalidateCyclingRequest(
      anim.current.userTook,
      reqId.current
    )
    if (nextId !== reqId.current) releaseLoading()
    reqId.current = nextId
    anim.current.userTook = true
    clearTimeout(anim.current.timer)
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
  const runHistory = useRunHistory(INITIAL_ENTRY)
  const resetHistory = runHistory.reset

  const { veiled, veilSwap } = useSwapVeil()

  const showTypedPrompt = useCallback(
    text =>
      veilSwap(() => {
        if (!anim.current.userTook) runRequest(derive(text))
      }),
    [veilSwap, anim, runRequest]
  )

  usePrecacheDemos()

  useAttractCycle({
    anim,
    sectionRef,
    setDText,
    onTyped: showTypedPrompt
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
    } else if (INITIAL_REQ.status !== 'success') {
      runRequest(INITIAL_SNAPSHOT)
    }
  }, [runRequest, resetHistory])

  const D = useMemo(() => derive(dText, dVert), [dText, dVert])
  const canRun = dText.trim().length > 0 && req.status !== 'loading'

  const dSegments = useMemo(
    () => promptSegments(dText, D.vertical),
    [dText, D.vertical]
  )

  const brandHostname = useMemo(
    () =>
      D.vertical === 'search' ? '' : getBrandHostname(parseLocal(dText).url),
    [dText, D.vertical]
  )
  const brand = useDomainBrand(brandHostname)

  const handleRun = () => {
    if (!canRun) return
    trackEvent('hero run request', { product: D.vertical, source: 'input' })
    stopTyping()
    closeMenu()
    writeSharedState(dText, dVert)
    runHistory.visit(dText, dVert)
    runRequest(D)
  }

  const navigate = offset => {
    const entry = runHistory.step(offset)
    if (!entry) return
    trackEvent('hero navigate history', {
      direction: historyDirection(offset)
    })
    stopTyping()
    closeMenu()
    takeOver(entry.q)
    setDVert(entry.product)
    writeSharedState(entry.q, entry.product)
    runRequest(derive(entry.q, entry.product))
  }

  const onEditorInput = () => {
    const el = editorRef.current
    if (!el) return
    reqId.current = cancelInFlight(reqId.current)
    releaseLoading()
    const text = readComposerText(el)
    pendingCaret.current = getCaretOffset(el)
    takeOver(text)
    setDVert(null)
    closeMenu()
  }

  const onEditorFocus = () => {
    if (!anim.current.userTook) {
      const target = CYCLE[anim.current.ci]
      if (dText !== target) pendingCaret.current = target.length
      takeOver(target)
      runRequest(derive(target))
    } else {
      stopTyping()
    }
    setIsFocused(true)
  }

  useIsomorphicLayoutEffect(() => {
    const el = editorRef.current
    if (!el || pendingCaret.current == null) return
    if (document.activeElement === el) setCaretOffset(el, pendingCaret.current)
    pendingCaret.current = null
  })

  useIsomorphicLayoutEffect(() => {
    if (isFocused) return
    if (revealPromptStart.current) {
      revealPromptStart.current = false
      if (editorRef.current) editorRef.current.scrollLeft = 0
      return
    }
    scrollCaretIntoView(editorRef.current)
  }, [dText, isFocused])

  const removeUrl = () => {
    const { raw } = parseLocal(dText)
    if (!raw) return
    const text = dText.replace(raw, '').replace(/ {2,}/g, ' ')
    if (editorRef.current) {
      editorRef.current.focus()
      pendingCaret.current = text.length
    }
    takeOver(text)
    writeSharedState(text, dVert)
  }

  const typedUrl = () => {
    const p = parseLocal(dText)
    if (!p.raw) return null
    const v = dVert || p.vertical
    return canonicalDemoUrl(p.url, v) === DEFAULT_URLS[v] ? null : p.raw
  }

  const applyPick = (prompt, vertical) => {
    if (prompt !== dText) revealPromptStart.current = true
    else if (editorRef.current) editorRef.current.scrollLeft = 0
    takeOver(prompt)
    setDVert(vertical)
    closeMenu()
    if (chipRef.current) chipRef.current.focus()
    writeSharedState(prompt, vertical)
    runHistory.visit(prompt, vertical)
    runRequest(derive(prompt, vertical))
  }

  const pickVertical = k => {
    trackEvent('hero run request', { product: k, source: 'menu' })
    const template = PROMPTS[k] || ''
    const url = typedUrl() || (k !== 'search' && shortUrl(DEFAULT_URLS[k]))
    applyPick(url ? `${template} of ${url}` : template, k)
  }

  const pickProvider = ({ key, demo }) => {
    const { prompt, vertical } = demoPick(demo)
    trackEvent('hero run request', {
      product: vertical,
      provider: key,
      source: 'menu'
    })
    applyPick(prompt, vertical)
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

  return (
    <Section id='hero' ref={sectionRef}>
      <Overlay start='60%' />
      <Content>
        <HeroHeadline />

        <Caption
          forwardedAs='p'
          css={theme({
            pt: 3,
            maxWidth: layout.large,
            mx: 'auto'
          })}
        >
          The web scraping API built for AI agents.{' '}
          <LineBreak breakpoints={[2, 3]} />
          Any URL, rendered in a real browser, returned as data your agent can
          use.
        </Caption>

        <HeroActions />

        <ResultPanel tab={dTab} setTab={setDTab} req={req} stale={outputStale}>
          <HeroComposer
            editorRef={editorRef}
            chipRef={chipRef}
            menuRef={menuRef}
            dSegments={dSegments}
            brand={brand}
            isFocused={isFocused}
            dText={dText}
            D={D}
            menuState={menuState}
            menuVisible={menuVisible}
            req={req}
            canRun={canRun}
            onEditorInput={onEditorInput}
            onEditorFocus={onEditorFocus}
            setIsFocused={setIsFocused}
            removeUrl={removeUrl}
            handleRun={handleRun}
            stopTyping={stopTyping}
            toggleMenu={toggleMenu}
            onMenuKeyDown={onMenuKeyDown}
            pickVertical={pickVertical}
            pickProvider={pickProvider}
            navIndex={runHistory.index}
            navStack={runHistory.entries}
            handleBack={() => navigate(-1)}
            handleForward={() => navigate(1)}
          />
        </ResultPanel>

        <AgentConnect D={D} />
      </Content>
    </Section>
  )
}

export default Hero
