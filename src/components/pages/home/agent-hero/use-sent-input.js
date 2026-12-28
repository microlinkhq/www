import { useEffect, useRef, useState } from 'react'

export const useSentInput = ({ asked, typed }) => {
  const [sent, setSent] = useState(false)
  const typedLength = useRef(typed.length)

  useEffect(() => {
    setSent(true)
  }, [asked])

  useEffect(() => {
    const typing = typed.length > typedLength.current && typed !== asked
    if (typing) setSent(false)
    typedLength.current = typed.length
  }, [typed, asked])

  return { sent, edit: () => setSent(false) }
}
