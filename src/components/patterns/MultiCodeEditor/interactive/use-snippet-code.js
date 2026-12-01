import { useState } from 'react'

export const useSnippetCode = ({ url, snippet }) => {
  const [code, setCode] = useState(snippet)
  const [previousSnippet, setPreviousSnippet] = useState(snippet)

  if (url && snippet !== previousSnippet) {
    setPreviousSnippet(snippet)
    setCode(snippet)
  }

  return [code, setCode]
}
