import { useCallback, useRef, useState } from 'react'
import { recallText, rememberText } from '../last-read'

export const READER_FAILED =
  'We couldn’t load the extractor. Check your connection and try again. Your text is still here.'

export const useTextContacts = emptyMessage => {
  const [recalled] = useState(recallText)
  const [text, setText] = useState(recalled?.text ?? '')
  const [inputError, setInputError] = useState('')
  const [result, setResult] = useState(recalled?.result ?? null)
  const [error, setError] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const latestRef = useRef(0)
  const submittedRef = useRef({
    text: recalled?.text ?? '',
    countries: recalled?.result.countries ?? []
  })

  const read = useCallback(
    async (value, countries) => {
      const attempt = ++latestRef.current
      const text = value.trim()
      submittedRef.current = { text, countries }
      setError(null)
      if (!text) {
        setInputError(emptyMessage)
        setResult(null)
        rememberText(null)
        setIsLoading(false)
        return
      }
      setIsLoading(true)
      try {
        const { readContacts } = await import('helpers/read-contacts')
        if (attempt !== latestRef.current) return
        const nextResult = { ...readContacts(text, countries), countries }
        setResult(nextResult)
        rememberText({ text, result: nextResult })
      } catch {
        if (attempt !== latestRef.current) return
        setResult(null)
        setError({ message: READER_FAILED })
      } finally {
        setIsLoading(false)
      }
    },
    [emptyMessage]
  )

  const readAgain = useCallback(
    countries => {
      const submitted = submittedRef.current
      if (!submitted.text || `${submitted.countries}` === `${countries}`) return
      read(submitted.text, countries)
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
