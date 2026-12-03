import { layout, theme, SECTION_VERTICAL_SPACING } from 'theme'
import React from 'react'

import Container from 'components/elements/Container'
import Flex from 'components/elements/Flex'

import { OutputPane } from './output-pane'
import { SourcePane } from './source-pane'
import { TemplateGallery } from './template-gallery'
import { useHtmlToImage } from './use-html-to-image'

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

  return (
    <>
      <Container
        as='section'
        id='tool'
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
              html={state.html}
              options={state.options}
              image={state.image}
              error={state.error}
              isLoading={state.isLoading}
              changeOption={state.changeOption}
              changeSize={state.changeSize}
              dismissError={state.dismissError}
            />
          </PaneSlot>
        </Flex>
      </Container>
      <TemplateGallery template={state.template} onPick={handlePickTemplate} />
    </>
  )
}
