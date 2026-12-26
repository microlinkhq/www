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
    const attempt = ++latestRef.current
    const text = value.trim()
    submittedTextRef.current = text
    setError(null)
    if (!text) {
      setInputError(EMPTY_TEXT)
      setResult(null)
      setIsLoading(false)
      return
    }
    setIsLoading(true)
    try {
      const { readContacts } = await import('helpers/read-contacts')
      if (attempt !== latestRef.current) return
      setResult({ ...readContacts(text, countries), countries })
    } catch {
      if (attempt !== latestRef.current) return
      setResult(null)
      setError({ message: READER_FAILED })
    } finally {
      setIsLoading(false)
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
