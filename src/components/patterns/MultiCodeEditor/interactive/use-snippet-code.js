import { useState } from 'react'

export const useSnippetCode = ({ url, snippet }) => {
  const [code, setCode] = useState(snippet)

  if (url && snippet !== code) setCode(snippet)

  return code
}
