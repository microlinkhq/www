import { useEffect, useId, useRef, useState } from 'react'
import {
  addToHistory,
  handleProtocolPaste,
  pushToStack,
  stripForDisplay,
  reloadTarget,
  stripHttps,
  toAddress,
  toNavigableUrl
} from 'helpers/browser-address'
import { BROWSER_TAB, tabNeedsResponse } from 'helpers/browser-tabs'
import { useAttractPulse } from './use-attract-pulse'
import { useDemoUi } from './use-demo-ui'

const BLUR_SUBMIT_DELAY_MS = 150

const STAYS_FOCUSED_SELECTOR = 'input, [role="listbox"]'

export const useBrowserNavigation = ({
  firstUrl,
  defaultHistory,
  load,
  hasNerdStats,
  detailsPending = false,
  followUrl
}) => {
  const [inputUrl, setInputUrl] = useState(firstUrl)
  const [history, setHistory] = useState(defaultHistory)
  const [navStack, setNavStack] = useState([firstUrl])
  const [navIndex, setNavIndex] = useState(0)
  const [activeIndex, setActiveIndex] = useState(-1)
  const [followedUrl, setFollowedUrl] = useState()
  const [activeTab, setActiveTab] = useState(BROWSER_TAB)
  const tabsId = useId()
  const inputRef = useRef(null)
  const skipBlurRef = useRef(false)
  const blurTimerRef = useRef(null)
  const {
    isGlowing,
    isAttractMode,
    isPulsing,
    isFocused,
    hasInteracted,
    setIsGlowing,
    setIsAttractMode,
    setIsPulsing,
    setIsFocused,
    setHasInteracted
  } = useDemoUi()

  const followTarget = followUrl ? toNavigableUrl(followUrl) : ''
  if (followTarget && followTarget !== followedUrl) {
    setFollowedUrl(followTarget)
    setInputUrl(followTarget)
    setNavStack([followTarget])
    setNavIndex(0)
    setHistory(entries => addToHistory(entries, followTarget))
  }

  useAttractPulse({ hasInteracted, setIsGlowing, setIsPulsing })

  useEffect(() => () => clearTimeout(blurTimerRef.current), [])

  const currentUrl = navStack[navIndex]
  const latestUrlRef = useRef(currentUrl)
  useEffect(() => {
    latestUrlRef.current = currentUrl
  }, [currentUrl])
  const latestLoadRef = useRef(load)
  useEffect(() => {
    latestLoadRef.current = load
  }, [load])
  const showsResponse = tabNeedsResponse(activeTab)

  const stopAttract = () => {
    setIsGlowing(false)
    setIsAttractMode(false)
    setIsPulsing(false)
    setHasInteracted(true)
  }

  const leaveField = () => {
    skipBlurRef.current = true
    inputRef.current?.blur()
    setIsFocused(false)
  }

  const discardDraft = () => {
    setInputUrl(currentUrl)
    setIsFocused(false)
  }

  const submitUrl = (url, loadOptions) => {
    const normalized = toNavigableUrl(url)
    if (!normalized) return discardDraft()
    setIsFocused(false)
    const nextStack = pushToStack(navStack, navIndex, normalized)
    setInputUrl(normalized)
    setHistory(entries => addToHistory(entries, normalized))
    setNavStack(nextStack)
    setNavIndex(nextStack.length - 1)
    latestLoadRef.current(normalized, {
      track: true,
      needsResponseDetails: showsResponse,
      ...loadOptions
    })
  }

  const goTo = nextIndex => {
    leaveField()
    stopAttract()
    const url = navStack[nextIndex]
    setNavIndex(nextIndex)
    setInputUrl(url)
    load(url, { needsResponseDetails: showsResponse })
  }

  const handleBack = () => {
    if (navIndex === 0) return
    goTo(navIndex - 1)
  }

  const handleForward = () => {
    if (navIndex >= navStack.length - 1) return
    goTo(navIndex + 1)
  }

  const handleChange = e => {
    setInputUrl(toAddress(e.target.value))
    setActiveIndex(-1)
    stopAttract()
  }

  const handlePaste = e =>
    handleProtocolPaste(e, value => {
      setInputUrl(value)
      setActiveIndex(-1)
      stopAttract()
    })

  const handleFocus = () => {
    clearTimeout(blurTimerRef.current)
    skipBlurRef.current = false
    setIsFocused(true)
    setActiveIndex(-1)
    stopAttract()
  }

  const handleBlur = e => {
    const value = e.target.value
    blurTimerRef.current = setTimeout(() => {
      if (skipBlurRef.current) {
        skipBlurRef.current = false
        return
      }
      if (latestUrlRef.current !== currentUrl) {
        setIsFocused(false)
        return
      }
      if (toNavigableUrl(value) === currentUrl) {
        discardDraft()
      } else {
        submitUrl(value)
      }
    }, BLUR_SUBMIT_DELAY_MS)
  }

  const handleHistoryClick = url => {
    leaveField()
    stopAttract()
    submitUrl(url)
  }

  const handleKeyDown = e => {
    if (e.nativeEvent?.isComposing) return
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActiveIndex(index => (index + 1) % history.length)
      return
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActiveIndex(index => (index <= 0 ? history.length - 1 : index - 1))
      return
    }
    if (e.key === 'Enter') {
      if (activeIndex >= 0) {
        e.preventDefault()
        handleHistoryClick(history[activeIndex])
        return
      }
      leaveField()
      submitUrl(e.target.value)
    }
    if (e.key === 'Escape') {
      leaveField()
      discardDraft()
    }
  }

  const handleReload = () => {
    const draft = reloadTarget({
      isFocused,
      fieldValue: inputRef.current?.value,
      currentUrl
    })
    leaveField()
    if (draft) return submitUrl(draft)
    setInputUrl(currentUrl)
    latestLoadRef.current(currentUrl, {
      track: true,
      needsResponseDetails: showsResponse
    })
  }

  const handleTabChange = tab => {
    leaveField()
    stopAttract()

    const needsResponseDetails = tabNeedsResponse(tab)
    const draft = toNavigableUrl(inputUrl)
    if (draft && draft !== currentUrl) {
      submitUrl(draft, { needsResponseDetails })
    } else {
      discardDraft()
      const opensResponse = needsResponseDetails && !showsResponse
      if (opensResponse && !hasNerdStats && !detailsPending) {
        load(currentUrl, { needsResponseDetails })
      }
    }

    setActiveTab(tab)
  }

  const handleWindowClick = e => {
    if (e.target.closest(STAYS_FOCUSED_SELECTOR)) return
    if (document.activeElement === inputRef.current) return
    setIsFocused(false)
  }

  return {
    currentUrl,
    details: { tabsId, activeTab, isLoading: detailsPending },
    handleWindowClick,
    toolbar: {
      navIndex,
      navStack,
      handleBack,
      handleForward,
      ui: { isGlowing, isAttractMode, isPulsing, isFocused, hasInteracted },
      inputRef,
      displayValue: isFocused
        ? stripHttps(inputUrl)
        : stripForDisplay(inputUrl),
      handleChange,
      handlePaste,
      handleFocus,
      handleBlur,
      handleKeyDown,
      handleReload,
      isLoading: detailsPending,
      history,
      activeIndex,
      handleHistoryClick,
      tabsId,
      activeTab,
      handleTabChange
    }
  }
}
