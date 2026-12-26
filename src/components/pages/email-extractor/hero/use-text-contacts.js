import { useCallback, useRef, useState } from 'react'

export const EMPTY_TEXT = 'Paste some text with emails or phone numbers.'
export const READER_FAILED =
  'We couldn’t load the extractor. Check your connection and try again. Your text is still here.'

export const useTextContacts = () => {
  const [text, setText] = useState('')
  const [inputError, setInputError] = useState('')
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const latestRef = useRef(0)
  const submittedTextRef = useRef('')

  const read = useCallback(async (value, countries) => {
    if (!value.trim()) {
      setInputError(EMPTY_TEXT)
      return
    }
    submittedTextRef.current = value
    const attempt = ++latestRef.current
    const isLatest = () => attempt === latestRef.current
    setInputError('')
    setError(null)
    setIsLoading(true)
    try {
      const { readContacts } = await import('helpers/read-contacts')
      if (isLatest()) {
        setResult({ ...readContacts(value, countries), countries })
      }
    } catch {
      if (!isLatest()) return
      setResult(null)
      setError({ message: READER_FAILED })
    } finally {
      if (isLatest()) setIsLoading(false)
    }
  }, [])

  const readAgain = useCallback(
    countries => {
      if (submittedTextRef.current) read(submittedTextRef.current, countries)
    },
    [read]
  )

  return {
    text,
    inputError,
    result,
    error,
    isLoading,
    read,
    readAgain,
    handleChange: event => {
      setInputError('')
      setText(event.target.value)
    }
  }
}
