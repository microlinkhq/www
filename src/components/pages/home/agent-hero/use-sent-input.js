import { useState } from 'react'

export const useSentInput = ({ run, typed, autoTyping = false }) => {
  const [state, setState] = useState({ run, sent: true })

  const submitted = state.run !== run && typed === run.prompt

  if (submitted) {
    setState({ run, sent: true })
  } else if (autoTyping && state.sent) {
    setState({ run, sent: false })
  }

  const sent = submitted ? true : autoTyping ? false : state.sent

  return {
    sent,
    edit: () => setState({ run, sent: false })
  }
}
