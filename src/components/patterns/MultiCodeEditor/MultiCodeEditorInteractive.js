import If from 'components/elements/If'
import { theme } from 'theme'

import { useCodeLanguage } from 'components/hook/use-code-language'
import React, { useState, useCallback, useId, useMemo } from 'react'
import { mqlCode } from 'helpers/mql-code'
import { usesApiKey } from 'helpers/needs-api-key'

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
  getEditorHeight,
  getSnippetHeight
} from './interactive/editor-state'
import { useExecuteRequest } from './interactive/use-execute-request'
import { showResponseFade, useCurrentViewText } from './interactive/hooks'

const DEFAULT_VIEW = 'code'
const SNIPPET_LANGUAGE = 'JavaScript'
const SNIPPET_METHOD = /microlink\.(\w+)\(/

const snippetLabel = snippet => {
  const method = snippet.match(SNIPPET_METHOD)?.[1]
  return method ? `Runnable ${method} example` : 'Runnable example'
}

function MultiCodeEditorInteractive ({
  mqlCode: mqlCodeProps,
  snippet,
  height = 180,
  defaultResponseData,
  headerContent,
  showAction = true,
  contentId,
  contentRole,
  contentLabelledBy
}) {
  const { url, binding, sdkMethod, ...mqlOpts } = mqlCodeProps || {}

  const codeSnippets = useMemo(() => {
    if (snippet) return { [SNIPPET_LANGUAGE]: snippet }
    if (!url) return {}
    return mqlCode(url, {
      ...mqlOpts,
      ...(binding && { binding }),
      ...(sdkMethod && { sdkMethod })
    })
  }, [snippet, url, binding, sdkMethod, mqlOpts])

  const availableLanguages = useMemo(
    () => Object.keys(codeSnippets),
    [codeSnippets]
  )

  const [language, setLanguage] = useCodeLanguage(
    availableLanguages,
    getDefaultLanguage(availableLanguages)
  )

  const code = codeSnippets[language] || ''
  const initialResponseData = defaultResponseData ?? null
  const [responseData, setResponseData] = useState(initialResponseData)
  const [isLoading, setIsLoading] = useState(false)
  const [activeView, setActiveView] = useState(DEFAULT_VIEW)
  const [isExpanded, setIsExpanded] = useState(false)
  const viewsId = useId()
  const navigationId = responseData ? viewsId : null

  const requestKey = JSON.stringify(mqlCodeProps ?? null)
  const [previousRequestKey, setPreviousRequestKey] = useState(requestKey)
  if (requestKey !== previousRequestKey) {
    setPreviousRequestKey(requestKey)
    setActiveView(DEFAULT_VIEW)
    setResponseData(initialResponseData)
    setIsLoading(false)
    setIsExpanded(false)
  }

  const [previousLanguage, setPreviousLanguage] = useState(language)
  if (language !== previousLanguage) {
    setPreviousLanguage(language)
    setActiveView(DEFAULT_VIEW)
  }

  const parseCodeAndExecute = useExecuteRequest({
    url,
    mqlOpts,
    requestKey,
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

  const opensInBrowser = !usesApiKey({ url, ...mqlOpts })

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
    () => (
      <TerminalActions
        handleOpenInBrowser={opensInBrowser ? handleOpenInBrowser : undefined}
        getCurrentViewText={getCurrentViewText}
      />
    ),
    [opensInBrowser, handleOpenInBrowser, getCurrentViewText]
  )

  if (!url && !responseData) {
    return null
  }

  return (
    <>
      {!snippet && (
        <SeoCodeSnippets
          codeSnippets={codeSnippets}
          url={url}
          mqlOpts={mqlOpts}
        />
      )}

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
          role={snippet ? 'group' : 'application'}
          aria-label={
            snippet
              ? snippetLabel(snippet)
              : 'Interactive code editor and API testing tool'
          }
        >
          <div
            style={{
              height: snippet
                ? getSnippetHeight({ snippet, isExpanded })
                : getEditorHeight({ height, isExpanded })
            }}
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
              responseData={responseData}
              language={language}
            />

            <If
              condition={showResponseFade(responseData)}
              render={() => (
                <FadeOverlay $position='bottom' aria-hidden='true' />
              )}
            />
          </div>

          {activeView === 'code' && (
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
