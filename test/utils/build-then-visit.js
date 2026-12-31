import { act } from 'react'
import { hydrateRoot } from 'react-dom/client'
import { renderToString } from 'react-dom/server'
import { vi } from 'vitest'

const BUILD_TIME_ZONE = 'UTC'

export const buildThenVisit = async (
  page,
  { builtAt, visitedAt, visitorTimeZone = BUILD_TIME_ZONE }
) => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  vi.useFakeTimers({ toFake: ['Date'] })

  try {
    vi.stubEnv('TZ', BUILD_TIME_ZONE)
    vi.setSystemTime(builtAt)
    const container = document.createElement('div')
    container.innerHTML = renderToString(page)
    const served = container.textContent

    vi.stubEnv('TZ', visitorTimeZone)
    vi.setSystemTime(visitedAt)
    const errors = []
    let root
    await act(async () => {
      root = hydrateRoot(container, page, {
        onRecoverableError: error => errors.push(error.message)
      })
    })
    const shown = container.textContent
    await act(async () => root.unmount())

    return { served, shown, errors }
  } finally {
    vi.useRealTimers()
    vi.unstubAllGlobals()
    vi.unstubAllEnvs()
  }
}
