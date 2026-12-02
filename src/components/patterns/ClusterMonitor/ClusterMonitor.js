import useSWR from 'swr'

const SEPARATOR = '\n┌'

const NO_STATUS = { resume: '', info: '' }

export const fetchStatus = endpoint =>
  globalThis.fetch(endpoint).then(res => {
    if (!res.ok) throw new Error(`Status request failed with ${res.status}`)
    return res.text()
  })

export const parseStatus = data => {
  const index = data.indexOf(SEPARATOR)
  if (index === -1) return { resume: data, info: '' }
  return { resume: data.slice(0, index), info: data.slice(index + 1) }
}

const ClusterMonitor = ({ children, endpoint, ...opts }) => {
  const { data, error } = useSWR(endpoint, fetchStatus, {
    refreshInterval: 3000,
    ...opts
  })
  const hasStatus = typeof data === 'string'

  return children({
    ...(hasStatus ? parseStatus(data) : NO_STATUS),
    isLoading: !hasStatus && !error,
    isUnavailable: !hasStatus && Boolean(error)
  })
}

export default ClusterMonitor
