import React, { Suspense, lazy, useEffect, useState } from 'react'

const Panel =
  process.env.NODE_ENV === 'production' ? null : lazy(() => import('./panel'))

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
