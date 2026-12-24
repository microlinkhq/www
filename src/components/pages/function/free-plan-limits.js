import {
  FREE_PLAN_CONCURRENT_REQUESTS,
  FREE_PLAN_FUNCTION_CODE_SIZE,
  FREE_PLAN_REQUESTS_PER_DAY
} from 'helpers/free-tier'
import {
  FREE_PLAN_FUNCTION_TIMEOUT_SECONDS,
  PAID_FUNCTION_TIMEOUT_SPAN
} from 'helpers/plan-timeouts'

export const FREE_PLAN_LIMITS_ANSWER = `Yes. A function needs an API key, and the free one works: with it, a function runs for up to ${FREE_PLAN_FUNCTION_TIMEOUT_SECONDS} seconds with 64 MB of memory, ${FREE_PLAN_FUNCTION_CODE_SIZE} bytes of code, same-origin requests only and up to ${FREE_PLAN_CONCURRENT_REQUESTS} concurrent requests, within ${FREE_PLAN_REQUESTS_PER_DAY}\u00a0requests a day. Paid plans raise the limits to ${PAID_FUNCTION_TIMEOUT_SPAN} seconds by plan, 128 MB, unlimited code size and unrestricted outgoing requests.`
