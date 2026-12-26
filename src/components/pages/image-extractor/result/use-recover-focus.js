import { useEffect, useRef } from 'react'
import { focusOnMount } from 'components/hook/use-focus-on-mount'

const isFocusLost = () =>
  !document.activeElement || document.activeElement === document.body

export const useRecoverFocus = phase => {
  const node = useRef(null)
  const previousRef = useRef(null)

  useEffect(() => {
    const hasChanged = phase !== previousRef.current
    previousRef.current = phase
    focusOnMount(node.current, hasChanged && isFocusLost())
  }, [phase])

  return node
}
