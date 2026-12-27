import { useCallback, useLayoutEffect, useRef } from 'react'
import microlink from 'helpers/microlink'
import { needsApiKey, needsPaidPlan } from 'helpers/needs-api-key'
import { ACCOUNT_ERROR_CODE, isSignedIn } from 'helpers/session-request'
import { toRawResponse } from './raw-response'

export const withoutSnippetKey = options =>
  Object.fromEntries(
    Object.entries(options).filter(([key]) => key !== 'apiKey')
  )

const SIGN_IN_REQUIRED = {
  status: 'rejected',
  signInRequired: true,
  headers: {},
  body: new Uint8Array()
}

const PAID_PLAN_REQUIRED = { ...SIGN_IN_REQUIRED, paidPlan: true }

const NEEDS_KEY_FOR_SITE = 'EPROXYNEEDED'

export const useExecuteRequest = ({
  url,
  mqlOpts,
  requestKey,
  setIsLoading,
  setResponseData
}) => {
  const latestKeyRef = useRef(requestKey)

  useLayoutEffect(() => {
    latestKeyRef.current = requestKey
  }, [requestKey])

  return useCallback(async () => {
    const options = withoutSnippetKey(mqlOpts)
    if (needsApiKey({ url, ...options }) && !isSignedIn()) {
      setResponseData(
        needsPaidPlan(options) ? PAID_PLAN_REQUIRED : SIGN_IN_REQUIRED
      )
      return true
    }
    const startedKey = requestKey
    setIsLoading(true)
    let applied = false
    try {
      const result = await (async () => {
        try {
          const raw = await microlink.request(url, options)
          return { status: 'fulfilled', ...toRawResponse(raw) }
        } catch (error) {
          if (error.code === NEEDS_KEY_FOR_SITE && !isSignedIn()) {
            return SIGN_IN_REQUIRED
          }
          if (error.code === ACCOUNT_ERROR_CODE) {
            return { ...SIGN_IN_REQUIRED, accountMessage: error.description }
          }
          const {
            headers,
            name,
            statusCode,
            message,
            url: errorUrl,
            ...body
          } = error
          const encoder = new TextEncoder()
          const errorBody = encoder.encode(JSON.stringify(body))

          return {
            status: 'rejected',
            headers: headers || {},
            body: errorBody
          }
        }
      })()

      if (latestKeyRef.current === startedKey) {
        setResponseData(result)
        applied = true
      }
    } finally {
      if (latestKeyRef.current === startedKey) {
        setIsLoading(false)
      }
    }
    return applied
  }, [url, mqlOpts, requestKey, setIsLoading, setResponseData])
}
