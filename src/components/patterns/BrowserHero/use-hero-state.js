import { useEffect, useRef, useState } from 'react'

export const useHeroState = initialResult => {
  const [result, setResult] = useState(initialResult)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState(null)
  const [nerdStats, setNerdStats] = useState(null)
  const abortRef = useRef(null)

  useEffect(() => () => abortRef.current?.abort(), [])

  return {
    result,
    isLoading,
    error,
    nerdStats,
    request: { abortRef, setIsLoading, setError, setResult, setNerdStats }
  }
}
