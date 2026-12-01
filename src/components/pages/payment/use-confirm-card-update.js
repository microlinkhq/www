import { useEffect } from 'react'

import { once } from 'helpers/once'

import { confirmCardUpdate } from './confirm-card-update'
import { PAYMENT_STATE } from './constants'
import { redirectUrl } from './redirect-url'

const confirmCardUpdateOnce = once(confirmCardUpdate)

export const useConfirmCardUpdate = ({
  paymentState,
  stripePromise,
  clientSecret,
  apiEndpoint,
  apiKey,
  customerId
}) =>
  useEffect(() => {
    if (paymentState === PAYMENT_STATE.redirected) {
      confirmCardUpdateOnce({
        stripePromise,
        clientSecret,
        apiEndpoint,
        apiKey,
        customerId
      })
        .then(() => (window.location = redirectUrl(PAYMENT_STATE.success)))
        .catch(() => (window.location = redirectUrl(PAYMENT_STATE.failed)))
    }
  }, [
    apiEndpoint,
    apiKey,
    clientSecret,
    customerId,
    paymentState,
    stripePromise
  ])
