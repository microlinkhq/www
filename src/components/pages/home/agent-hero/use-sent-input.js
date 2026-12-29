import { useState } from 'react'

export const useSentInput = ({ run, typed, autoTyping = false }) => {
  const [state, setState] = useState({ run, sent: true })
  const submitted = state.run !== run && typed === run.prompt

  let sent = state.sent
  if (submitted) {
    sent = true
    setState({ run, sent: true })
  } else if (autoTyping) {
    sent = false
    if (state.sent) setState({ run, sent: false })
  }

  return {
    sent,
    edit: () => setState({ run, sent: false })
  }
}
