import { colors, theme, transition } from 'theme'
import styled from 'styled-components'
import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import { MOBILE_BP } from 'components/patterns/Tools/layout'
import { ToolSheet } from 'components/patterns/Tools/ToolSurface'

export const PREVIEW_HEIGHT = '450px'

export const PREVIEW_HEIGHT_MOBILE = '400px'

export const SmallActionButton = styled(Box).attrs({
  as: 'button',
  type: 'button'
})`
  ${theme({
    fontFamily: 'sans',
    fontSize: 0,
    fontWeight: 'bold',
    px: 3,
    py: '8px',
    borderRadius: '6px',
    cursor: 'pointer'
  })}
  display: inline-flex;
  align-items: center;
  gap: 6px;
  border: 1px solid ${colors.black10};
  background: white;
  color: ${colors.black80};
  transition: background ${transition.short}, color ${transition.short};
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;

  &:hover {
    background: ${colors.black05};
    color: ${colors.black};
  }

  &:focus-visible {
    outline: 2px solid ${colors.link};
    outline-offset: 2px;
  }
`

export const MobileHiddenInline = styled(Box).attrs({ as: 'span' })`
  @media (max-width: ${MOBILE_BP - 1}px) {
    display: none;
  }
`

export const ResultPane = styled(ToolSheet).withConfig({
  shouldForwardProp: prop => prop !== '$autoHeight'
})`
  ${theme({ width: '100%' })}
  min-width: 0;
  border: none;
  box-shadow: none;
  overflow: ${({ $autoHeight }) => ($autoHeight ? 'visible' : 'hidden')};
  height: ${({ $autoHeight }) =>
    $autoHeight ? 'auto' : PREVIEW_HEIGHT_MOBILE};
  min-height: ${({ $autoHeight }) =>
    $autoHeight ? '0' : PREVIEW_HEIGHT_MOBILE};

  @media (min-width: ${MOBILE_BP}px) {
    flex: ${({ $autoHeight }) =>
      $autoHeight ? '1 1 auto' : `1 0 ${PREVIEW_HEIGHT}`};
    height: ${({ $autoHeight }) => ($autoHeight ? 'auto' : PREVIEW_HEIGHT)};
    min-height: ${({ $autoHeight }) => ($autoHeight ? '0' : PREVIEW_HEIGHT)};
  }
`

export const PaneHeader = styled(Flex)`
  ${theme({ px: 3, py: 2, gap: 2 })}
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid ${colors.black05};
  background: #fafafa;
  flex-shrink: 0;
`
