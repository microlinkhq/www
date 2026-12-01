import React, { useRef } from 'react'
import { ErrorModal as ErrorModalDialog } from 'components/patterns/ApiError/ErrorModal'
import { useErrorModalFocus } from 'components/hook/use-error-modal-focus'

export const ErrorModal = ({ error, setError }) => {
  const errorModalRef = useRef(null)
  useErrorModalFocus({ error, setError, errorModalRef })

  return (
    <ErrorModalDialog
      error={error}
      setError={setError}
      errorModalRef={errorModalRef}
    />
  )
}
