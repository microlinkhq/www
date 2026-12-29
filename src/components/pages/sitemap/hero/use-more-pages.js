import { useState } from 'react'

import { normalizeApiError } from 'helpers/api-error'
import {
  fetchSitemap,
  isPartial,
  joinAnswers,
  mostComplete
} from 'helpers/sitemap'

const LOAD_MORE_FAILED = "We couldn't load more pages."

const listFrom = ({ previous, cursor, answer, isRepeated }) => ({
  previous,
  cursor,
  answer,
  sitemap: previous ? joinAnswers(previous, answer) : answer,
  needsRepeat:
    isPartial(answer, previous?.total) && !(isRepeated && answer.cursor)
})

const repeatLast = async ({ previous, cursor, answer }, ask) =>
  listFrom({
    previous,
    cursor,
    answer: mostComplete(
      answer,
      await ask({ cursor, force: true }),
      previous?.total
    ),
    isRepeated: true
  })

const followCursor = async ({ sitemap, answer: { cursor } }, ask) =>
  listFrom({ previous: sitemap, cursor, answer: await ask({ cursor }) })

export const useMorePages = result => {
  const [state, setState] = useState({ result: null })
  const isShown = state.result === result
  const list = isShown
    ? state
    : { result, ...(result && listFrom({ answer: result.sitemap })) }

  const load = async step => {
    if (list.isLoading) return
    const { site, filters } = result
    const ask = options => fetchSitemap(site, { ...filters, ...options })
    const settle = next =>
      setState(current =>
        current.result === result
          ? { ...list, isLoading: false, error: null, ...next }
          : current
      )

    setState({ ...list, isLoading: true, error: null })
    try {
      settle({ ...(await step(list, ask)), failedStep: null })
    } catch (error) {
      settle({
        error: normalizeApiError.fromMql(error, LOAD_MORE_FAILED),
        failedStep: step,
        needsRepeat: list.needsRepeat && !list.answer.cursor
      })
    }
  }

  return {
    sitemap: list.sitemap,
    needsRepeat: Boolean(list.needsRepeat),
    isLoadingMore: Boolean(list.isLoading),
    moreError: list.error,
    loadMore: () => load(list.needsRepeat ? repeatLast : followCursor),
    retryLoad: () => load(list.failedStep)
  }
}
