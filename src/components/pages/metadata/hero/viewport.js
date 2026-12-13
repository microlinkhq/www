import React, { useRef } from 'react'
import { theme } from 'theme'
import Box from 'components/elements/Box'
import { ErrorModal } from 'components/patterns/ApiError/ErrorModal'
import { BrowserDetails } from 'components/patterns/BrowserToolbar/BrowserDetails'
import { useErrorModalFocus } from 'components/hook/use-error-modal-focus'
import { MetadataPreview } from './preview'

export const Viewport = ({
  metaData,
  isSaved,
  isLoading,
  details,
  nerdStats,
  snippets,
  prompt,
  error,
  setError
}) => {
  const errorModalRef = useRef(null)
  useErrorModalFocus({ error, setError, errorModalRef })

  return (
    <Box
      css={theme({
        position: 'relative',
        zIndex: 1,
        bg: 'gray0'
      })}
    >
      <MetadataPreview
        data={metaData}
        isSaved={isSaved}
        isLoading={isLoading}
      />
      <BrowserDetails
        {...details}
        headers={nerdStats?.stats}
        snippets={snippets}
        prompt={prompt}
        response={nerdStats?.response}
      />
      {error && (
        <ErrorModal
          error={error}
          setError={setError}
          errorModalRef={errorModalRef}
        />
      )}
    </Box>
  )
}
