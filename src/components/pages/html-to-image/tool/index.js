import { layout, theme, SECTION_VERTICAL_SPACING } from 'theme'
import React from 'react'

import Container from 'components/elements/Container'
import {
  OptionsPanelOuter,
  PreviewOuter,
  ToolLayout
} from 'components/pages/screenshot'

import { OptionsPanel } from './options-panel'
import { Preview } from './preview'
import { useHtmlToImage } from './use-html-to-image'

export const HtmlToImageTool = () => {
  const state = useHtmlToImage()
  const handleRetry = state.generate

  return (
    <Container
      as='section'
      id='tool'
      css={theme({
        px: ['16px', '25px'],
        maxWidth: ['100%', layout.normal, '1460px', '1460px'],
        py: SECTION_VERTICAL_SPACING
      })}
    >
      <ToolLayout>
        <OptionsPanelOuter>
          <OptionsPanel {...state} />
        </OptionsPanelOuter>
        <PreviewOuter>
          <Preview
            html={state.html}
            options={state.options}
            image={state.image}
            error={state.error}
            isLoading={state.isLoading}
            onRetry={handleRetry}
          />
        </PreviewOuter>
      </ToolLayout>
    </Container>
  )
}
