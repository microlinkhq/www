import { useState } from 'react'

import { normalizeApiError } from 'helpers/api-error'
import { fetchSitemap, joinAnswers } from 'helpers/sitemap'

const LOAD_MORE_FAILED = "We couldn't load more pages."

export const useMorePages = result => {
  const [state, setState] = useState({ result: null })
  const isShown = state.result === result
  const list = isShown ? state : { result, sitemap: result?.sitemap }

  const loadMore = async () => {
    if (list.isLoading) return
    const { site, filters } = result
    const settle = next =>
      setState(current =>
        current.result === result ? { ...list, ...next } : current
      )

    setState({ ...list, isLoading: true, error: null })
    try {
      const { cursor } = list.sitemap
      const answer = await fetchSitemap(site, { ...filters, cursor })
      settle({ sitemap: joinAnswers(list.sitemap, answer), error: null })
    } catch (error) {
      settle({ error: normalizeApiError.fromMql(error, LOAD_MORE_FAILED) })
    }
  }

  return {
    sitemap: list.sitemap,
    isLoadingMore: Boolean(list.isLoading),
    moreError: list.error,
    loadMore
  }
}
