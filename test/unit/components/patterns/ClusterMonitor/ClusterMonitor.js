import { afterEach, describe, expect, test, vi } from 'vitest'

import {
  fetchStatus,
  parseStatus
} from '../../../../../src/components/patterns/ClusterMonitor/ClusterMonitor'

const ENDPOINT = 'https://k8s.microlink.io/'

const respond = (status, body) =>
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => ({ ok: status < 400, status, text: async () => body }))
  )

describe('fetchStatus', () => {
  afterEach(() => vi.unstubAllGlobals())

  test('returns the status text', async () => {
    respond(200, 'nodes 3\n┌ cpu 12%')
    await expect(fetchStatus(ENDPOINT)).resolves.toBe('nodes 3\n┌ cpu 12%')
    expect(globalThis.fetch).toHaveBeenCalledWith(ENDPOINT)
  })

  test('rejects an error response instead of showing its body', async () => {
    respond(502, '<html>Bad gateway</html>')
    await expect(fetchStatus(ENDPOINT)).rejects.toThrow('502')
  })
})

describe('parseStatus', () => {
  test('splits the summary from the table', () => {
    expect(parseStatus('nodes 3\n┌ cpu 12%')).toEqual({
      resume: 'nodes 3',
      info: '┌ cpu 12%'
    })
  })

  test('keeps every table after the first', () => {
    expect(parseStatus('nodes 3\n┌ a\n┌ b')).toEqual({
      resume: 'nodes 3',
      info: '┌ a\n┌ b'
    })
  })

  test('shows a summary without a table as it is', () => {
    expect(parseStatus('nodes 3')).toEqual({ resume: 'nodes 3', info: '' })
  })
})
