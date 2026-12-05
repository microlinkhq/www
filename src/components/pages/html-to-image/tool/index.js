import { layout, theme, SECTION_VERTICAL_SPACING } from 'theme'
import React from 'react'

import Container from 'components/elements/Container'
import Flex from 'components/elements/Flex'

import { ImageUrlPanel } from './image-url-panel'
import { OutputPane } from './output-pane'
import { SourcePane } from './source-pane'
import { TemplateGallery } from './template-gallery'
import { useHtmlToImage } from './use-html-to-image'
import { useImageUrl } from './use-image-url'

const WORKSPACE_HEIGHT = '720px'
const STACKED_PANE_HEIGHT = '480px'

const PaneSlot = ({ children }) => (
  <Flex
    css={theme({
      flex: ['none', 'none', 1, 1],
      minWidth: 0,
      height: [STACKED_PANE_HEIGHT, STACKED_PANE_HEIGHT, '100%', '100%']
    })}
  >
    {children}
  </Flex>
)

export const HtmlToImageTool = () => {
  const state = useHtmlToImage()
  const handlePickTemplate = state.pickTemplate
  const handleRetry = state.generate
  const handleGenerate = state.generate
  const imageUrl = useImageUrl(state.html, state.options, state.values)

  return (
    <>
      <Container
        as='section'
        id='tool'
        tabIndex={-1}
        css={theme({
          px: ['16px', '25px'],
          maxWidth: ['100%', layout.normal, '1460px', '1460px'],
          py: SECTION_VERTICAL_SPACING
        })}
      >
        <Flex
          css={theme({
            flexDirection: ['column', 'column', 'row', 'row'],
            gap: 3,
            height: ['auto', 'auto', WORKSPACE_HEIGHT, WORKSPACE_HEIGHT]
          })}
        >
          <PaneSlot>
            <SourcePane {...state} />
          </PaneSlot>
          <PaneSlot>
            <OutputPane
              html={state.previewHtml}
              options={state.options}
              image={state.image}
              error={state.error}
              isLoading={state.isLoading}
              changeOption={state.changeOption}
              changeSize={state.changeSize}
              dismissError={state.dismissError}
              onRetry={handleRetry}
            />
          </PaneSlot>
        </Flex>
        <ImageUrlPanel
          html={state.html}
          values={state.values}
          url={imageUrl.url}
          mqlCode={imageUrl.mqlCode}
          tooLarge={imageUrl.tooLarge}
          failed={imageUrl.failed}
          changeValue={state.changeValue}
          onSubmit={handleGenerate}
        />
      </Container>
      <TemplateGallery template={state.template} onPick={handlePickTemplate} />
    </>
  )
}
