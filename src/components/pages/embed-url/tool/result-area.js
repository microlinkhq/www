import { colors, theme } from 'theme'
import React, { useState, useCallback } from 'react'
import { RotateCcw } from 'lucide-react'
import styled, { keyframes } from 'styled-components'
import Box from 'components/elements/Box'
import Caps from 'components/elements/Caps'
import Flex from 'components/elements/Flex'
import Text from 'components/elements/Text'
import { SegmentedControl } from 'components/elements/SegmentedControl/SegmentedControl'
import { ToolError } from 'components/patterns/ApiError/ToolError'
import { MOBILE_BP } from 'components/patterns/Tools/layout'
import { FadeIn } from 'components/patterns/Tools/preview-primitives'
import { ToolSheet } from 'components/patterns/Tools/ToolSurface'
import { getResultPreview } from '../result-preview'
import { useEditHint } from '../use-edit-hint'

import { ConfigEditor } from './config-editor'
import { HtmlPane } from './html-pane'
import { LoadingState } from './loading-state'
import { PreviewPane } from './preview-pane'
import {
  PREVIEW_HEIGHT,
  PREVIEW_HEIGHT_MOBILE,
  SmallActionButton
} from './result-shell'

const PreviewSectionLabel = styled(Caps)`
  ${theme({ fontSize: 0, color: 'black60', pb: 1 })}
  display: block;
  letter-spacing: 1px;
  font-weight: 700;
`

const editDiscoveryFadeIn = keyframes`
  from { opacity: 0; transform: translate(-50%, 4px); }
  to { opacity: 1; transform: translate(-50%, 0); }
`

const editDiscoveryFadeOut = keyframes`
  from { opacity: 1; transform: translate(-50%, 0); }
  to { opacity: 0; transform: translate(-50%, 4px); }
`

const EditDiscoveryPopover = styled(Box).withConfig({
  shouldForwardProp: prop => prop !== '$leaving'
})`
  position: absolute;
  bottom: 8px;
  left: 50%;
  transform: translate(-50%, 0);
  background: ${colors.black};
  color: #fff;
  font-family: 'Inter', system-ui, sans-serif;
  font-size: 11px;
  font-weight: 500;
  line-height: 1.3;
  letter-spacing: 0.1px;
  padding: 4px 10px;
  border-radius: 6px;
  white-space: nowrap;
  pointer-events: none;
  z-index: 20;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.18);
  animation: ${({ $leaving }) =>
      $leaving ? editDiscoveryFadeOut : editDiscoveryFadeIn}
    220ms ease-out both;

  &::after {
    content: '';
    position: absolute;
    top: -3px;
    left: 50%;
    transform: translateX(-50%) rotate(45deg);
    width: 7px;
    height: 7px;
    background: ${colors.black};
    border-radius: 1px;
  }

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`

const PreviewWithHint = styled(Box)`
  position: relative;
  width: 100%;
`

const ResultGrid = styled(Flex)`
  ${theme({ gap: 3, width: '100%' })}
  flex-direction: column;
  align-items: stretch;

  @media (min-width: ${MOBILE_BP}px) {
    flex-direction: row;
  }
`

const PreviewColumn = styled(Flex)`
  ${theme({ gap: 2, width: '100%' })}
  flex-direction: column;
  min-width: 0;
  flex: 1 1 0;
`

const ResultLoading = () => (
  <ToolSheet
    css={{
      height: PREVIEW_HEIGHT_MOBILE,
      border: 'none',
      boxShadow: 'none',
      [`@media (min-width: ${MOBILE_BP}px)`]: { height: PREVIEW_HEIGHT }
    }}
  >
    <FadeIn
      key='loading'
      css={theme({
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        flex: 1,
        px: 3,
        gap: 4
      })}
    >
      <LoadingState />
    </FadeIn>
  </ToolSheet>
)

const ResultError = ({ error, onRetry }) => (
  <ToolSheet
    css={{
      height: PREVIEW_HEIGHT_MOBILE,
      [`@media (min-width: ${MOBILE_BP}px)`]: { height: PREVIEW_HEIGHT }
    }}
  >
    <FadeIn
      key='error'
      css={theme({
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        flex: 1,
        px: 4,
        textAlign: 'center'
      })}
    >
      <ToolError error={error} onRetry={onRetry} source='embed-url' />
    </FadeIn>
  </ToolSheet>
)

export const PREVIEW_FORMATS = [
  { value: 'iframe', label: 'Iframe' },
  { value: 'card', label: 'Card' }
]

export const previewFormatOf = useCard => (useCard ? 'card' : 'iframe')

export const useCardFromFormat = format => format === 'card'

const PreviewFormatToggle = ({ useCard, setUseCard }) => (
  <Flex
    css={{
      flexDirection: 'column',
      alignItems: 'center',
      width: '100%',
      gap: 6
    }}
  >
    <SegmentedControl
      name='Preview format'
      options={PREVIEW_FORMATS}
      value={previewFormatOf(useCard)}
      onChange={format => setUseCard(useCardFromFormat(format))}
    />
    <Text
      css={theme({
        fontSize: 0,
        color: 'black50',
        fontFamily: 'sans',
        textAlign: 'center',
        maxWidth: '320px',
        lineHeight: 1.5
      })}
    >
      {useCard
        ? 'A preview card you can theme and edit inline.'
        : "The provider's native player. Drop it in as-is."}
    </Text>
  </Flex>
)

const PreviewResultColumn = ({
  showCard,
  canReset,
  handleReset,
  editHint,
  showEditHint,
  previewHtml,
  iframeScripts,
  hoverTarget,
  onEditField,
  onFrameHeight
}) => (
  <PreviewColumn>
    <Flex
      css={{
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 8,
        minHeight: 28,
        flexWrap: 'wrap'
      }}
    >
      <PreviewSectionLabel as='span'>Live preview</PreviewSectionLabel>
      {showCard && canReset
        ? (
          <SmallActionButton
            onClick={handleReset}
            aria-label='Reset all preview settings and edits to defaults'
          >
            <RotateCcw size={14} />
            Reset to defaults
          </SmallActionButton>
          )
        : null}
    </Flex>
    <PreviewWithHint onMouseEnter={showCard ? showEditHint : undefined}>
      <PreviewPane
        html={previewHtml}
        hasIframe={!showCard}
        hoverTarget={hoverTarget}
        scripts={!showCard ? iframeScripts : undefined}
        onEditField={onEditField}
        onFrameHeight={onFrameHeight}
      />
      {showCard && editHint !== 'idle'
        ? (
          <EditDiscoveryPopover
            role='status'
            aria-live='polite'
            $leaving={editHint === 'leaving'}
          >
            Click any text to edit it
          </EditDiscoveryPopover>
          )
        : null}
    </PreviewWithHint>
  </PreviewColumn>
)

export const ResultArea = ({
  isLoading,
  error,
  data,
  onRetry,
  config,
  setConfig,
  onReset,
  hasSavedPreset,
  provider
}) => {
  const [hoverTarget, setHoverTarget] = useState(null)
  const [useCard, setUseCard] = useState(false)
  const [editOverrides, setEditOverrides] = useState({})
  const { editHint, showEditHint } = useEditHint(data)
  const [frameSrc, setFrameSrc] = useState()
  const [frameHeight, setFrameHeight] = useState()
  const [prevData, setPrevData] = useState(data)

  if (data !== prevData) {
    setPrevData(data)
    setUseCard(false)
    setEditOverrides({})
  }

  const onEditField = useCallback((field, value) => {
    setEditOverrides(prev => {
      if ((prev[field] ?? '') === value) return prev
      return { ...prev, [field]: value }
    })
  }, [])

  const onFrameHeight = useCallback((height, src) => {
    setFrameHeight(height)
    setFrameSrc(src)
  }, [])

  const handleReset = useCallback(() => {
    setEditOverrides({})
    onReset()
  }, [onReset])

  const hasEdits = Object.keys(editOverrides).length > 0

  if (isLoading) return <ResultLoading />

  if (error) return <ResultError error={error} onRetry={onRetry} />

  if (!data) return null

  const { apiHasIframe, showCard, iframeScripts, previewHtml, copyHtml } =
    getResultPreview({
      data,
      config,
      useCard,
      editOverrides,
      measuredFrame: { src: frameSrc, height: frameHeight }
    })

  return (
    <Flex
      css={theme({
        flexDirection: 'column',
        gap: 3,
        width: '100%',
        alignItems: 'stretch'
      })}
    >
      {apiHasIframe
        ? (
          <PreviewFormatToggle useCard={useCard} setUseCard={setUseCard} />
          )
        : null}
      <ResultGrid>
        {showCard
          ? (
            <ConfigEditor
              config={config}
              setConfig={setConfig}
              setHoverTarget={setHoverTarget}
            />
            )
          : null}
        <PreviewResultColumn
          showCard={showCard}
          canReset={hasSavedPreset || hasEdits}
          handleReset={handleReset}
          editHint={editHint}
          showEditHint={showEditHint}
          previewHtml={previewHtml}
          iframeScripts={iframeScripts}
          hoverTarget={hoverTarget}
          onEditField={onEditField}
          onFrameHeight={onFrameHeight}
        />
      </ResultGrid>
      <HtmlPane html={copyHtml} provider={provider} />
    </Flex>
  )
}
