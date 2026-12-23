import React, { useState } from 'react'
import { shadows } from 'theme'

import { HeroEditorTabs } from 'components/patterns/MultiCodeEditor/hero-editor-tabs'
import MultiCodeEditorInteractive from 'components/patterns/MultiCodeEditor/MultiCodeEditorInteractive'

const EDITOR_ID = 'product-hero-editor'

export const EDITOR_FRAME = {
  '& > div, & > div > div:first-child': {
    width: '100%'
  },
  '& > div > div:first-child': {
    boxShadow: shadows[4]
  }
}

export const HeroEditor = ({
  mqlCode,
  examples,
  examplesLabel = 'Examples',
  editorHeight = 320
}) => {
  const [exampleIndex, setExampleIndex] = useState(0)
  const activeMqlCode = examples ? examples[exampleIndex].mqlCode : mqlCode

  return (
    <MultiCodeEditorInteractive
      height={editorHeight}
      mqlCode={activeMqlCode}
      contentId={examples ? EDITOR_ID : undefined}
      contentRole={examples ? 'tabpanel' : undefined}
      contentLabelledBy={
        examples ? `product-hero-tab-${exampleIndex}` : undefined
      }
      headerContent={
        examples
          ? (
            <HeroEditorTabs
              examples={examples}
              selectedIndex={exampleIndex}
              onSelect={setExampleIndex}
              ariaLabel={examplesLabel}
              idPrefix='product-hero-tab'
              controlsId={EDITOR_ID}
            />
            )
          : undefined
      }
    />
  )
}
