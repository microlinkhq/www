import React from 'react'
import { editorTemplateHref } from 'helpers/editor-template-href'
import { FunctionExampleCard } from 'components/patterns/FunctionExampleCard'
import { withContainer } from 'helpers/hoc/with-container'

export const EditorCard = withContainer(({ template, title, code }) => (
  <FunctionExampleCard
    href={editorTemplateHref(template)}
    title={title}
    code={code}
  />
))
