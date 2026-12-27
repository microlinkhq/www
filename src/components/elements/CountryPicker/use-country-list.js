import { useCallback, useState } from 'react'

export const useCountryList = () => {
  const [CountryList, setCountryList] = useState(null)
  const [hasFailed, setHasFailed] = useState(false)

  const load = useCallback(async () => {
    setHasFailed(false)
    try {
      const { CountryList } = await import('./CountryList')
      setCountryList(() => CountryList)
    } catch {
      setHasFailed(true)
    }
  }, [])

  return { CountryList, hasFailed, load }
}
