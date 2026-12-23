import useRawQueryState from '@kikobeats/use-query-state/gatsby'

const withStringUrl = query => {
  if (query.url === undefined || typeof query.url === 'string') return query
  const { url, ...rest } = query
  return rest
}

export const useQueryState = (...args) => {
  const [query, setQuery] = useRawQueryState(...args)
  return [withStringUrl(query), setQuery]
}
