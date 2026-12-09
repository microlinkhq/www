import React, { useRef } from 'react'
import { theme } from 'theme'
import Box from 'components/elements/Box'
import { ErrorModal } from 'components/patterns/ApiError/ErrorModal'
import NerdStatsOverlay from 'components/patterns/NerdStats/NerdStats'
import { useErrorModalFocus } from 'components/hook/use-error-modal-focus'
import { MetadataPreview } from './preview'

export const Viewport = ({
  metaData,
  isSaved,
  isLoading,
  showNerdStats,
  nerdStats,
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
      {showNerdStats && nerdStats && (
        <NerdStatsOverlay
          stats={nerdStats.stats}
          mqlQuery={nerdStats.query}
          responseData={nerdStats.response}
        />
      )}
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
