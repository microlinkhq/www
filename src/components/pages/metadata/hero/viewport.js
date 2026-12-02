import React, { useRef } from 'react'
import { theme } from 'theme'
import Box from 'components/elements/Box'
import { ErrorModal } from 'components/patterns/ApiError/ErrorModal'
import { useErrorModalFocus } from 'components/hook/use-error-modal-focus'
import { SavedLabel } from 'components/patterns/SavedLabel'
import { MetadataPreview } from './preview'

export const Viewport = ({ metaData, isSaved, isLoading, error, setError }) => {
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
      <MetadataPreview data={metaData} isLoading={isLoading} />
      {isSaved && <SavedLabel />}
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
