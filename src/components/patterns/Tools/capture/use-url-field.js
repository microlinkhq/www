import { useState } from 'react'
import isUrl from 'is-url-http/lightweight'

import { normalizeUrl } from 'helpers/url-input'

const INVALID_URL = 'Please enter a valid URL (e.g., example.com)'

const canAlwaysSubmit = () => true

export const useUrlField = ({
  options,
  setOptions,
  onSubmit,
  isLoading,
  canSubmit = canAlwaysSubmit
}) => {
  const [urlError, setUrlError] = useState('')

  const submit = () => {
    const url = normalizeUrl(options.url)
    if (!isUrl(url)) {
      setUrlError(INVALID_URL)
      return
    }
    if (!canSubmit()) return
    setOptions(prev => ({ ...prev, url }))
    setUrlError('')
    onSubmit(url)
  }

  return {
    urlError,
    value: options.url,
    onChange: event => {
      const url = event.target.value
      setOptions(prev => ({ ...prev, url }))
      setUrlError('')
    },
    onKeyDown: event => {
      if (event.key !== 'Enter') return
      event.preventDefault()
      if (!isLoading) submit()
    },
    submit
  }
}
