'use strict'

const { setTimeout: sleep } = require('timers/promises')

const MIN_PAID_CONCURRENCY = 5
const KEYLESS_CONCURRENCY = 2
const MAX_RATE_LIMIT_RETRIES = 5
const MAX_RETRY_AFTER_SECONDS = 60
const RATE_LIMITED = 429

const retryAfterSeconds = ({ statusCode, headers }) => {
  if (statusCode !== RATE_LIMITED) return
  const seconds = Number.parseFloat(headers?.['retry-after'])
  if (seconds <= MAX_RETRY_AFTER_SECONDS) return seconds
}

const concurrencyFor = apiKey =>
  apiKey ? MIN_PAID_CONCURRENCY : KEYLESS_CONCURRENCY

const retryRateLimited = async (request, { wait = sleep } = {}) => {
  for (let retries = 0; ; retries++) {
    try {
      return await request()
    } catch (error) {
      const seconds = retryAfterSeconds(error)
      if (seconds === undefined || retries === MAX_RATE_LIMIT_RETRIES) {
        throw error
      }
      await wait(seconds * 1000 * (retries + 1))
    }
  }
}

module.exports = {
  KEYLESS_CONCURRENCY,
  MAX_RATE_LIMIT_RETRIES,
  MAX_RETRY_AFTER_SECONDS,
  MIN_PAID_CONCURRENCY,
  concurrencyFor,
  retryRateLimited
}
