import { useCallback, useState } from 'react'

const sameEntry = (a, b) => !!a && a.q === b.q && a.product === b.product

export const startHistory = entry => ({ entries: [entry], index: 0 })

export const visitEntry = (history, entry) => {
  if (sameEntry(history.entries[history.index], entry)) return history
  const entries = [...history.entries.slice(0, history.index + 1), entry]
  return { entries, index: entries.length - 1 }
}

export const moveHistory = (history, offset) => {
  const index = history.index + offset
  return history.entries[index] ? { ...history, index } : history
}

export const historyDirection = offset => (offset < 0 ? 'back' : 'forward')

export const stepHistory = (history, offset) => {
  const next = moveHistory(history, offset)
  if (next === history) return null
  return next
}

export const useRunHistory = initialEntry => {
  const [history, setHistory] = useState(() => startHistory(initialEntry))

  const visit = useCallback(
    (q, product) => setHistory(h => visitEntry(h, { q, product })),
    []
  )

  const reset = useCallback(
    (q, product) => setHistory(startHistory({ q, product })),
    []
  )

  const step = offset => {
    const next = stepHistory(history, offset)
    if (!next) return null
    setHistory(next)
    return next.entries[next.index]
  }

  return { ...history, visit, reset, step }
}
