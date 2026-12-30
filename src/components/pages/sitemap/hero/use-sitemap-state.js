import { useCallback, useState } from 'react'

import {
  WEB_URL,
  useQueryLoad,
  useUrlRequest
} from 'components/hook/use-url-request'
import { trackEvent } from 'helpers/gtag'
import { fetchSitemap, toPathPattern, toSiteUrl } from 'helpers/sitemap'

const INSPECT_EVENT = 'sitemap inspect'

const NO_FILTERS = { include: '', subdomains: false }

const filtersOf = ({ include, subdomains }) => ({
  include: typeof include === 'string' ? include : '',
  subdomains: subdomains === 'true'
})

const toSentFilters = ({ include, subdomains }) => ({
  include: toPathPattern(include),
  subdomains
})

const toQuery = (url, { include, subdomains }) => ({
  url,
  ...(include && { include }),
  ...(subdomains && { subdomains: 'true' })
})

const siteKeyOf = value => {
  const url = WEB_URL.resolve(value.trim())
  return url ? toSiteUrl(url) : value
}

const SITEMAP_REQUEST = {
  ...WEB_URL,
  keyOf: (value, filters) =>
    `${siteKeyOf(value)} ${JSON.stringify(toSentFilters(filters))}`,
  emptyMessage: 'Enter a URL to inspect.',
  invalidMessage: 'Enter a valid URL format.',
  errorMessage: "We couldn't list the pages of this site.",
  toQuery,
  request: async (url, filters) => {
    const site = toSiteUrl(url)
    const sent = toSentFilters(filters)
    return {
      site,
      filters: sent,
      sitemap: await fetchSitemap(site, sent)
    }
  }
}

export const useSitemapState = () => {
  const [filters, setFilters] = useState(NO_FILTERS)
  const {
    query,
    setQuery,
    inputUrl,
    setInputUrl,
    inputError,
    setInputError,
    currentUrl,
    result,
    error,
    isLoading,
    skipBlurRef,
    run,
    load,
    isCurrent,
    handleChange,
    handleKeyDown,
    handleBlur
  } = useUrlRequest(SITEMAP_REQUEST)

  const open = useCallback(
    (url, nextFilters) => {
      setFilters(nextFilters)
      if (url) {
        run(url, { option: nextFilters, syncQuery: false })
        return
      }
      setInputUrl('')
      load()
    },
    [run, load, setInputUrl]
  )

  useQueryLoad({
    query,
    setQuery,
    onOpen: useCallback(
      () =>
        open(
          query.url,
          filtersOf({ include: query.include, subdomains: query.subdomains })
        ),
      [open, query.url, query.include, query.subdomains]
    ),
    onPopState: useCallback(
      params => {
        const url = params.get('url') || ''
        const nextFilters = filtersOf(Object.fromEntries(params))
        if (isCurrent(url, nextFilters)) {
          setFilters(nextFilters)
          setInputError('')
          return
        }
        open(url, nextFilters)
      },
      [isCurrent, open, setInputError]
    )
  })

  const list = (value, nextFilters) => {
    run(value, { option: nextFilters, syncQuery: false })
    const url = value.trim()
    if (WEB_URL.resolve(url)) {
      const { include, subdomains, ...others } = query
      setQuery({ ...others, ...toQuery(url, nextFilters) }, { replace: true })
    }
  }

  const submitUrl = value => {
    trackEvent(INSPECT_EVENT)
    if (isCurrent(value, filters) && result && !error) return
    list(value, filters)
  }

  return {
    inputUrl,
    inputError,
    filters,
    result,
    error,
    isLoading,
    handleChange,
    handleKeyDown,
    handleBlur: event => handleBlur(event, filters),
    handleFilter: change => setFilters(current => ({ ...current, ...change })),
    handleSubmit: event => {
      event.preventDefault()
      skipBlurRef.current = true
      submitUrl(inputUrl)
    },
    handleExample: url => {
      trackEvent(INSPECT_EVENT)
      skipBlurRef.current = true
      setFilters(NO_FILTERS)
      list(url, NO_FILTERS)
    },
    retry: () => submitUrl(inputUrl || currentUrl)
  }
}
