import React from 'react'

import { MultiCodeEditorInteractive } from './MultiCodeEditorInteractive'

export const snippetOf = children =>
  String(children.props.children.props.children).replace(/\n$/, '')

export const SdkExample = ({ mqlCode, children }) => (
  <MultiCodeEditorInteractive mqlCode={mqlCode} snippet={snippetOf(children)} />
)
