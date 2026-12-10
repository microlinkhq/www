import CodeEditor from 'components/elements/CodeEditor/CodeEditor'
import CodeCopy from 'components/elements/Codecopy'
import Flex from 'components/elements/Flex'
import Box from 'components/elements/Box'
import { useCodeLanguage } from 'components/hook/use-code-language'
import React, { createContext, useContext, useMemo } from 'react'
import { Download } from 'lucide-react'
import { SegmentedControl } from 'components/elements/SegmentedControl/SegmentedControl'
import styled from 'styled-components'
import { cx } from 'theme'

const SelectLanguage = ({ value, onChange, languages }) => (
  <SegmentedControl
    scrollable
    name='Code language'
    value={value}
    onChange={onChange}
    options={languages.map(language => ({ value: language, label: language }))}
  />
)

const Actions = styled(Flex)`
  position: relative;
  overflow: visible;
  width: 85%;
  margin-left: auto;
`

const DownloadButton = styled('button')`
  position: relative;
  top: -2px;
  display: inline-flex;
  align-items: center;
  margin-right: 14px;
  padding: 0;
  border: 0;
  background: none;
  cursor: pointer;
  color: ${cx('black20')};
  transition: color 300ms;

  &:hover {
    color: ${cx('black')};
  }
`

const downloadFile = (filename, text) => {
  const blob = new Blob([text], { type: 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  document.body.appendChild(anchor)
  anchor.click()
  document.body.removeChild(anchor)
  URL.revokeObjectURL(url)
}

const ActionComponent = ({
  setLanguage,
  language,
  languages,
  filename,
  text
}) => {
  return (
    <>
      <Actions>
        <Box css={{ width: '100%' }}>
          <SelectLanguage
            value={language}
            onChange={setLanguage}
            languages={languages}
          />
        </Box>
      </Actions>
      {filename && (
        <DownloadButton
          type='button'
          aria-label={`Download ${filename}`}
          title={`Download ${filename}`}
          onClick={() => downloadFile(filename, text)}
        >
          <Download size={16} />
        </DownloadButton>
      )}
      <CodeCopy text={text} />
    </>
  )
}

const EditorActionsContext = createContext(null)

const EditorActions = ({ text }) => (
  <ActionComponent {...useContext(EditorActionsContext)} text={text} />
)

const DEFAULT_LANGUAGE_INDEX = 1

const HEADER = {
  style: {
    marginBottom: '8px',
    height: 'auto',
    minHeight: '36px',
    paddingTop: 0,
    paddingBottom: 0
  }
}

const MultiCodeEditor = ({
  interactive,
  languages: codeByLanguage,
  download,
  aliases,
  ...props
}) => {
  const languages = useMemo(() => Object.keys(codeByLanguage), [codeByLanguage])

  const [language, setLanguage] = useCodeLanguage(
    languages,
    languages[DEFAULT_LANGUAGE_INDEX] || languages[0]
  )

  const code = codeByLanguage[language]

  // The tab label (e.g. `Vanilla`) doubles as the highlight language, but a
  // caller can remap it — e.g. the builder highlights its `Vanilla` tab as `js`
  // so it gets colors, without affecting other pages that reuse the label.
  const editorLanguage = (aliases && aliases[language]) || language

  const actions = useMemo(
    () => ({
      setLanguage,
      language,
      languages,
      filename: download && download[language]
    }),
    [setLanguage, language, languages, download]
  )

  return (
    <EditorActionsContext.Provider value={actions}>
      <CodeEditor
        interactive={interactive}
        header={HEADER}
        language={editorLanguage}
        {...props}
        ActionComponent={EditorActions}
      >
        {typeof code === 'function' ? code(props) : code}
      </CodeEditor>
    </EditorActionsContext.Provider>
  )
}

export default MultiCodeEditor
