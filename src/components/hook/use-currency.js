import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState
} from 'react'

import { regionFromTimeZone } from 'helpers/region'

const browserTimeZone = () => {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || ''
  } catch (_) {
    return ''
  }
}

const detectCurrency = () =>
  browserTimeZone().startsWith('Europe/') ? 'EUR' : 'USD'

export const detectRegion = () => regionFromTimeZone(browserTimeZone())

const SSR_SAFE_DEFAULT = 'USD'

export const CurrencyContext = createContext([SSR_SAFE_DEFAULT])
export const useCurrencyContext = () => useContext(CurrencyContext)

export const CurrencyProvider = ({ children }) => {
  const [currency, setCurrency] = useState(SSR_SAFE_DEFAULT)
  const [region, setRegion] = useState(undefined)
  useEffect(() => {
    setCurrency(detectCurrency())
    setRegion(detectRegion())
  }, [])
  const value = useMemo(() => [currency, region], [currency, region])

  return (
    <CurrencyContext.Provider value={value}>
      {children}
    </CurrencyContext.Provider>
  )
}
