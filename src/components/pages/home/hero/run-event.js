import { hasOutput } from 'components/pages/home/output'
import { extractDomain } from 'helpers/extract-domain'
import { trackEvent } from 'helpers/gtag'

const GA_PARAM_MAX_LENGTH = 100
const RUN_RESULT_EVENT = 'hero run result'
const EMAIL = /[^\s@/]+@[^\s@/]+/g
const URL_QUERY_OR_HASH = /(?<=\S)[?#]\S+/g

export const withoutPersonalData = prompt =>
  prompt.replace(URL_QUERY_OR_HASH, '').replace(EMAIL, '<email>')

export const runOutcome = req => {
  if (req.status !== 'success') return req.status
  return hasOutput(req) ? 'success' : 'empty'
}

export const isRunResult = update =>
  typeof update === 'object' && update.status !== 'loading'

export const runEvent = (req, source) => ({
  product: req.D.vertical,
  source,
  outcome: runOutcome(req),
  ...(req.errorCode && { code: req.errorCode }),
  action_matched: req.D.actionMatched,
  ran_example: req.D.ranExample,
  host: extractDomain(req.D.fullUrl),
  prompt: withoutPersonalData(req.D.prompt).slice(0, GA_PARAM_MAX_LENGTH),
  ...(req.elapsedMs !== undefined && { duration_ms: req.elapsedMs })
})

export const trackRun = (req, source) =>
  trackEvent(RUN_RESULT_EVENT, runEvent(req, source))
