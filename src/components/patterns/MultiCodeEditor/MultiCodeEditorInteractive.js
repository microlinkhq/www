import If from 'components/elements/If'
import { theme } from 'theme'

import { useCodeLanguage } from 'components/hook/use-code-language'
import React, { useState, useCallback, useId, useMemo } from 'react'
import { mqlCode } from 'helpers/mql-code'

import Terminal, { TERMINAL_WIDTH } from 'components/elements/Terminal/Terminal'

import SeoCodeSnippets from './interactive/seo-code-snippets'
import TerminalActions from './interactive/terminal-actions'
import ViewNavigation from './interactive/view-navigation'
import ContentArea from './interactive/content-area'
import FadeOverlay from './interactive/fade-overlay'
import Toolbar from './interactive/toolbar'
import {
  getApiQuery,
  getDefaultLanguage,
  getEditorHeight
} from './interactive/editor-state'
import { useExecuteRequest } from './interactive/use-execute-request'
import { useSnippetCode } from './interactive/use-snippet-code'
import {
  showResponseFade,
  useAutoExecute,
  useCurrentViewText
} from './interactive/hooks'

function MultiCodeEditorInteractive ({
  mqlCode: mqlCodeProps,
  height = 180,
  editable = false,
  autoExecute = false,
  bodyPreviewOnly = false,
  defaultResponseData,
  onLoadingChange,
  headerContent,
  showAction = true,
  contentId,
  contentRole,
  contentLabelledBy
}) {
  const { url, binding, ...mqlOpts } = mqlCodeProps || {}

  const codeSnippets = useMemo(
    () =>
      url ? mqlCode(url, { ...mqlOpts, ...(binding && { binding }) }) : {},
    [url, binding, mqlOpts]
  )

  const availableLanguages = useMemo(
    () => Object.keys(codeSnippets),
    [codeSnippets]
  )

  const [language, setLanguage] = useCodeLanguage(
    availableLanguages,
    getDefaultLanguage(availableLanguages)
  )

  const snippet = codeSnippets[language] || ''
  const [code, setCode] = useSnippetCode({ url, snippet })
  const initialResponseData = defaultResponseData ?? null
  const [responseData, setResponseData] = useState(initialResponseData)
  const [isLoading, setIsLoading] = useState(false)
  const normalizedDefaultView = bodyPreviewOnly ? 'body' : 'code'
  const [activeView, setActiveView] = useState(normalizedDefaultView)
  const [isExpanded, setIsExpanded] = useState(false)
  const viewsId = useId()
  const navigationId = !bodyPreviewOnly && responseData ? viewsId : null

  const requestKey = JSON.stringify(mqlCodeProps ?? null)
  const [previousDefaults, setPreviousDefaults] = useState({
    normalizedDefaultView,
    requestKey
  })
  if (
    previousDefaults.normalizedDefaultView !== normalizedDefaultView ||
    previousDefaults.requestKey !== requestKey
  ) {
    setPreviousDefaults({ normalizedDefaultView, requestKey })
    setActiveView(normalizedDefaultView)
    setResponseData(initialResponseData)
    setIsLoading(false)
    setIsExpanded(false)
  }

  const [previousLanguage, setPreviousLanguage] = useState(language)
  if (language !== previousLanguage) {
    setPreviousLanguage(language)
    setActiveView(normalizedDefaultView)
  }

  const parseCodeAndExecute = useExecuteRequest({
    url,
    mqlOpts,
    requestKey,
    onLoadingChange,
    setIsLoading,
    setResponseData
  })

  const executeRequest = useCallback(() => {
    if (!isLoading) {
      parseCodeAndExecute().then(applied => {
        if (!applied) return
        setActiveView('body')
        setIsExpanded(false)
      })
    }
  }, [isLoading, parseCodeAndExecute])

  useAutoExecute({
    autoExecute,
    url,
    mqlOpts,
    normalizedDefaultView,
    executeRequest
  })

  const handleViewClick = useCallback(
    view => {
      if (activeView === view && !isExpanded) {
        setIsExpanded(true)
      } else if (activeView === view && isExpanded) {
        setIsExpanded(false)
      } else {
        setActiveView(view)
      }
    },
    [activeView, isExpanded]
  )

  const opensInBrowser = !mqlOpts.apiKey

  const handleOpenInBrowser = useCallback(() => {
    const apiUrl = `https://api.microlink.io?${getApiQuery({ url, mqlOpts })}`
    window.open(apiUrl, '_blank')
  }, [url, mqlOpts])

  const handleLanguageChange = useCallback(
    event => setLanguage(event.target.value),
    [setLanguage]
  )

  const getCurrentViewText = useCurrentViewText({
    activeView,
    code,
    responseData
  })

  const MemoizedActionComponent = useCallback(
    () =>
      bodyPreviewOnly
        ? null
        : (
          <TerminalActions
            handleOpenInBrowser={opensInBrowser ? handleOpenInBrowser : undefined}
            getCurrentViewText={getCurrentViewText}
          />
          ),
    [bodyPreviewOnly, opensInBrowser, handleOpenInBrowser, getCurrentViewText]
  )

  if (!url && !responseData) {
    return null
  }

  return (
    <>
      <SeoCodeSnippets
        codeSnippets={codeSnippets}
        url={url}
        mqlOpts={mqlOpts}
      />

      <div>
        <Terminal
          blinkCursor={false}
          text={getCurrentViewText()}
          ActionComponent={MemoizedActionComponent}
          headerContent={headerContent}
          showAction={showAction}
          contentId={contentId}
          contentRole={contentRole}
          contentLabelledBy={contentLabelledBy}
          css={theme({ width: TERMINAL_WIDTH })}
          style={{ position: 'relative' }}
          role='application'
          aria-label='Interactive code editor and API testing tool'
        >
          <div
            style={{ height: getEditorHeight({ height, isExpanded }) }}
            aria-live='polite'
            aria-busy={isLoading}
          >
            <If
              condition={showResponseFade(responseData)}
              render={() => <FadeOverlay $position='top' aria-hidden='true' />}
            />

            <ContentArea
              viewsId={navigationId}
              activeView={activeView}
              code={code}
              setCode={setCode}
              editable={editable}
              responseData={responseData}
              language={language}
              codeSnippets={codeSnippets}
            />

            <If
              condition={showResponseFade(responseData)}
              render={() => (
                <FadeOverlay $position='bottom' aria-hidden='true' />
              )}
            />
          </div>

          {!bodyPreviewOnly && activeView === 'code' && (
            <Toolbar
              currentLanguage={language}
              onLanguageChange={handleLanguageChange}
              onExecute={executeRequest}
              isLoading={isLoading}
              availableLanguages={availableLanguages}
            />
          )}
        </Terminal>

        {navigationId && (
          <ViewNavigation
            viewsId={navigationId}
            activeView={activeView}
            onViewClick={handleViewClick}
            isExpanded={isExpanded}
          />
        )}
      </div>
    </>
  )
}

export default MultiCodeEditorInteractive
