import { PAYMENT_STATE } from './constants'

export const redirectUrl = (paymentState, id) => {
  const url = window.location.origin + window.location.pathname
  const query =
    paymentState === 'callback'
      ? { id, status: PAYMENT_STATE.redirected }
      : { status: paymentState }
  return `${url}?${new URLSearchParams(query).toString()}`
}
