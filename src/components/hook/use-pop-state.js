import { useEffect, useRef } from 'react'

export const usePopState = onPopState => {
  const ownPathRef = useRef()

  useEffect(() => {
    ownPathRef.current = window.location.pathname
  }, [])

  useEffect(() => {
    const handlePopState = () => {
      const { pathname, search } = window.location
      if (pathname === ownPathRef.current) {
        onPopState(new URLSearchParams(search))
      }
    }
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [onPopState])
}
