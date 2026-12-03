import { useEffect } from 'react'
import { scopeReferrerPolicy } from 'helpers/referrer-policy'

export const useReferrerPolicy = policy => {
  useEffect(() => scopeReferrerPolicy(document, policy), [policy])
}
