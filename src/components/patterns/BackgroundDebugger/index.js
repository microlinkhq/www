import React, { Suspense, lazy, useEffect, useState } from 'react'

export const panelFor = env =>
  env === 'production' ? null : lazy(() => import('./panel'))

const Panel = panelFor(process.env.NODE_ENV)

export const BackgroundDebugger = ({ enabled = false, initial, children }) => {
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])

  if (!enabled || !Panel || !mounted) return children

  return (
    <Suspense fallback={children}>
      <Panel initial={initial}>{children}</Panel>
    </Suspense>
  )
}
