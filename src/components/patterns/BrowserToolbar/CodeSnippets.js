import React from 'react'
import styled from 'styled-components'
import { theme } from 'theme'
import Flex from 'components/elements/Flex'
import Select from 'components/elements/Select/Select'
import { Code } from 'components/elements/CodeEditor/CodeEditor'
import { LANGUAGE_MAP } from 'components/patterns/MultiCodeEditor/interactive/language-map'
import { DOCK_CLEARANCE } from './chrome'
import { useSnippetLanguage } from './use-snippet-language'

const LANGUAGE_SELECT_WIDTH = '7rem'

const Snippets = styled(Flex)`
  ${theme({ flexDirection: 'column', minHeight: '100%' })};
`

const LanguageBar = styled(Flex)`
  ${theme({
    position: 'sticky',
    bottom: DOCK_CLEARANCE,
    justifyContent: 'flex-end',
    mt: 'auto',
    pt: 3,
    bg: 'white'
  })};
`

const LanguageSelect = styled(Select)`
  ${theme({
    bg: 'white',
    color: 'black',
    width: LANGUAGE_SELECT_WIDTH,
    fontSize: 1
  })};
`

export const CodeSnippets = ({ snippets }) => {
  const { languages, language, setLanguage, code } =
    useSnippetLanguage(snippets)

  return (
    <Snippets>
      <Code language={LANGUAGE_MAP[language] || 'javascript'} wrap>
        {code}
      </Code>
      <LanguageBar>
        <LanguageSelect
          value={language}
          onChange={event => setLanguage(event.target.value)}
          aria-label='Code language'
        >
          {languages.map(name => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </LanguageSelect>
      </LanguageBar>
    </Snippets>
  )
}
