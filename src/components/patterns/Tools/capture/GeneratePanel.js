import { theme } from 'theme'
import React from 'react'

import Box from 'components/elements/Box'

import { GenerateButton } from 'components/patterns/Tools/generate-button'
import {
  PanelRibbonLayout,
  StickyGenerateWrapper
} from 'components/patterns/Tools/layout'

import { UrlField } from './UrlField'
import { useUrlField } from './use-url-field'

export const GeneratePanel = ({
  id,
  example,
  generateLabel,
  options,
  setOptions,
  onSubmit,
  isLoading,
  canSubmit,
  children
}) => {
  const { submit, ...field } = useUrlField({
    options,
    setOptions,
    onSubmit,
    isLoading,
    canSubmit
  })

  return (
    <Box
      css={theme({
        p: [3, 4],
        border: 1,
        borderColor: 'black10',
        borderRadius: 3
      })}
    >
      <UrlField id={id} example={example} {...field} />
      <PanelRibbonLayout>{children}</PanelRibbonLayout>
      <StickyGenerateWrapper css={{ textAlign: 'center', marginTop: '10px' }}>
        <GenerateButton type='button' onClick={submit} loading={isLoading}>
          {generateLabel}
        </GenerateButton>
      </StickyGenerateWrapper>
    </Box>
  )
}
