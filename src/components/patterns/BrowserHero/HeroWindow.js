import React from 'react'
import { BrowserToolbar } from 'components/patterns/BrowserToolbar/BrowserToolbar'
import { BrowserWindow } from 'components/patterns/BrowserToolbar/BrowserWindow'

export const HeroWindow = ({
  browser,
  hero,
  apiUrl,
  snippets,
  prompt,
  children
}) => {
  const { isLoading, error, nerdStats, request } = hero

  return (
    <BrowserWindow onClick={browser.handleWindowClick}>
      <BrowserToolbar
        {...browser.toolbar}
        apiUrl={apiUrl}
        content={{
          headers: nerdStats?.stats,
          snippets,
          prompt,
          response: nerdStats?.response
        }}
      />
      {children({
        isLoading,
        details: browser.details,
        nerdStats,
        snippets,
        prompt,
        error,
        setError: request.setError
      })}
    </BrowserWindow>
  )
}
