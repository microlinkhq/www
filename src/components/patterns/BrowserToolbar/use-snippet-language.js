import { useMemo } from 'react'
import { useCodeLanguage } from 'components/hook/use-code-language'
import { getDefaultLanguage } from 'components/patterns/MultiCodeEditor/interactive/editor-state'

const NO_SNIPPETS = {}

export const useSnippetLanguage = snippets => {
  snippets = snippets || NO_SNIPPETS
  const languages = useMemo(() => Object.keys(snippets), [snippets])
  const [language, setLanguage] = useCodeLanguage(
    languages,
    getDefaultLanguage(languages)
  )
  return { languages, language, setLanguage, code: snippets[language] || '' }
}
