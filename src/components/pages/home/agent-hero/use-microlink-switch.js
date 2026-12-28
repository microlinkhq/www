import { useState } from 'react'

export const useMicrolinkSwitch = () => {
  const [enabled, setEnabled] = useState(true)
  return { enabled, toggle: () => setEnabled(current => !current) }
}
