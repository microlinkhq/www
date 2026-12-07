import React, { useCallback, useEffect, useMemo, useRef } from 'react'
import Monaco from '@monaco-editor/react'

import {
  defineMonacoTheme,
  editorOptions,
  MONACO_THEME
} from 'components/pages/editor/monaco-theme'

import { HTML_EDITOR_PATH } from '../shared'

const HtmlEditor = ({ value, onChange, onSubmit, onReady, ariaLabel }) => {
  const onSubmitRef = useRef(onSubmit)
  const options = useMemo(() => ({ ...editorOptions, ariaLabel }), [ariaLabel])
  const handleChange = useCallback(next => onChange(next ?? ''), [onChange])

  useEffect(() => {
    onSubmitRef.current = onSubmit
  }, [onSubmit])

  return (
    <Monaco
      path={HTML_EDITOR_PATH}
      language='html'
      value={value}
      theme={MONACO_THEME}
      options={options}
      loading={null}
      beforeMount={defineMonacoTheme}
      onChange={handleChange}
      onMount={(editor, monaco) => {
        editor.addAction({
          id: 'generate-image',
          label: 'Generate image',
          keybindings: [monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter],
          run: () => onSubmitRef.current()
        })
        onReady(editor)
      }}
    />
  )
}

export default HtmlEditor
