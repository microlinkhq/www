import React, {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState
} from 'react'
import styled from 'styled-components'
import { theme } from 'theme'

import Box from 'components/elements/Box'
import { Button } from 'components/elements/Button/Button'
import Flex from 'components/elements/Flex'
import Text from 'components/elements/Text'
import { useMounted } from 'components/hook/use-mounted'
import {
  Pane,
  PaneBar,
  PaneBody,
  PaneFooter
} from 'components/pages/editor/pane'

import { TEMPLATES } from '../templates'
import { HTML_EDITOR_PATH } from '../shared'
import { CompactSelect, MOBILE_SAFE_FONT_SIZE } from './compact-select'

const HtmlEditor = lazy(() => import('./html-editor'))

export const HTML_FIELD_ID = 'html-to-image-source'
export const HTML_ERROR_ID = 'html-to-image-error'
export const EDITOR_LABEL = 'HTML and CSS'
export const REPLACE_EDITS_PROMPT = 'Replace your HTML with this template?'
const CUSTOM_TEMPLATE = ''
const FINE_POINTER_QUERY = '(pointer: fine)'

const PlainEditor = styled.textarea`
  display: block;
  width: 100%;
  height: 100%;
  resize: none;
  border: 0;
  outline: none;
  white-space: pre-wrap;
  tab-size: 2;
  line-height: 1.5;
  ${theme({
    fontFamily: 'mono',
    fontSize: MOBILE_SAFE_FONT_SIZE,
    color: 'black80',
    bg: 'white',
    py: 3,
    px: 4
  })}
`

const hasFinePointer = () =>
  Boolean(globalThis.matchMedia?.(FINE_POINTER_QUERY).matches)

const generateOnShortcut = onSubmit => event => {
  if (!(event.metaKey || event.ctrlKey) || event.key !== 'Enter') return
  event.preventDefault()
  onSubmit()
}

const FileName = () => (
  <Text
    as='span'
    css={theme({
      display: ['none', 'inline-block', 'inline-block', 'inline-block'],
      fontFamily: 'mono',
      fontSize: 0,
      fontWeight: 'bold',
      color: 'black',
      bg: 'gray1',
      borderRadius: 2,
      px: 3,
      py: 2
    })}
  >
    {HTML_EDITOR_PATH}
  </Text>
)

const TemplatePicker = ({ template, onPick }) => (
  <CompactSelect
    aria-label='Start from a template'
    value={template ?? CUSTOM_TEMPLATE}
    onChange={event => {
      const isEdited = template === null
      if (isEdited && !globalThis.confirm(REPLACE_EDITS_PROMPT)) return
      onPick(event.target.value)
    }}
  >
    <option value={CUSTOM_TEMPLATE} disabled>
      Your HTML
    </option>
    {TEMPLATES.map(({ value, label }) => (
      <option key={value} value={value}>
        {label}
      </option>
    ))}
  </CompactSelect>
)

const useEditorHandle = () => {
  const plainRef = useRef(null)
  const monacoRef = useRef(null)
  const [monacoReady, setMonacoReady] = useState(false)

  const handleMonacoReady = useCallback(editor => {
    const plain = plainRef.current
    if (plain && plain === globalThis.document?.activeElement) {
      editor.setPosition(editor.getModel().getPositionAt(plain.selectionStart))
      editor.focus()
    }
    monacoRef.current = editor
    setMonacoReady(true)
  }, [])

  const focus = useCallback(() => {
    const target = monacoRef.current ?? plainRef.current
    target?.focus()
  }, [])

  return { plainRef, monacoReady, handleMonacoReady, focus }
}

const Editor = ({ html, inputError, changeHtml, generate, handle }) => {
  const { handleMonacoReady } = handle
  const mounted = useMounted()
  const wantsMonaco = mounted && hasFinePointer()

  return (
    <>
      {!handle.monacoReady && (
        <PlainEditor
          ref={handle.plainRef}
          id={HTML_FIELD_ID}
          aria-label={EDITOR_LABEL}
          value={html}
          spellCheck={false}
          autoCapitalize='none'
          autoCorrect='off'
          aria-invalid={Boolean(inputError)}
          aria-describedby={inputError ? HTML_ERROR_ID : undefined}
          onChange={event => changeHtml(event.target.value)}
          onKeyDown={generateOnShortcut(generate)}
        />
      )}
      {wantsMonaco && (
        <Box
          aria-hidden={!handle.monacoReady}
          css={theme({
            position: 'absolute',
            top: 0,
            right: 0,
            bottom: 0,
            left: 0,
            visibility: handle.monacoReady ? 'visible' : 'hidden'
          })}
        >
          <Suspense fallback={null}>
            <HtmlEditor
              value={html}
              onChange={changeHtml}
              onSubmit={generate}
              onReady={handleMonacoReady}
              ariaLabel={EDITOR_LABEL}
            />
          </Suspense>
        </Box>
      )}
    </>
  )
}

const FooterHint = ({ inputError, monacoReady }) => {
  if (inputError) {
    return (
      <Text
        as='span'
        id={HTML_ERROR_ID}
        role='alert'
        css={theme({ color: 'red8', fontSize: 0 })}
      >
        {inputError}
      </Text>
    )
  }
  return (
    <Text as='span' css={theme({ color: 'black60', fontSize: 0 })}>
      {monacoReady
        ? '⌘/Ctrl + Enter to generate · Ctrl + M to tab out of the editor'
        : '⌘/Ctrl + Enter to generate'}
    </Text>
  )
}

export const SourcePane = ({
  html,
  template,
  inputError,
  isLoading,
  changeHtml,
  pickTemplate,
  generate
}) => {
  const handle = useEditorHandle()
  const { focus } = handle

  useEffect(() => {
    if (inputError) focus()
  }, [inputError, focus])

  return (
    <Pane>
      <PaneBar>
        <Flex
          css={theme({ alignItems: 'center', gap: 2, flex: 1, minWidth: 0 })}
        >
          <FileName />
          <TemplatePicker template={template} onPick={pickTemplate} />
        </Flex>
        <Button variant='featured' loading={isLoading} onClick={generate}>
          Generate
        </Button>
      </PaneBar>
      <PaneBody>
        <Editor
          html={html}
          inputError={inputError}
          changeHtml={changeHtml}
          generate={generate}
          handle={handle}
        />
      </PaneBody>
      <PaneFooter>
        <FooterHint inputError={inputError} monacoReady={handle.monacoReady} />
      </PaneFooter>
    </Pane>
  )
}
