import { colors, theme, transition } from 'theme'
import React from 'react'
import { Check, Save } from 'lucide-react'
import styled from 'styled-components'

import Box from 'components/elements/Box'

import NerdStatsOverlay from 'components/patterns/NerdStats/NerdStats'

const markdownTextStyles = `
  font-family: 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, monospace;
  font-size: 14px;
  line-height: 1.6;
  color: rgba(0, 0, 0, 0.8);
  white-space: pre-wrap;
  word-break: break-word;
  -webkit-overflow-scrolling: touch;
  scrollbar-width: thin;
  scrollbar-color: ${colors.black10} transparent;

  &::-webkit-scrollbar {
    width: 6px;
  }

  &::-webkit-scrollbar-track {
    background: transparent;
  }

  &::-webkit-scrollbar-thumb {
    background: ${colors.black10};
    border-radius: 3px;
  }
`

const MarkdownPre = styled.pre`
  ${theme({ m: 0, p: 4 })}
  ${markdownTextStyles}
  overflow-y: auto;
  flex: 1;
  min-height: 0;
`

const MarkdownTextarea = styled.textarea`
  ${theme({ m: 0, p: 4 })}
  ${markdownTextStyles}
  overflow-y: auto;
  flex: 1;
  min-height: 0;
  background: #fffff8;
  border: none;
  outline: none;
  resize: none;
  width: 100%;
  box-sizing: border-box;

  &:focus {
    outline: none;
    box-shadow: none;
  }

  &:focus-visible {
    outline: none;
  }
`

const SaveBadge = styled(Box).attrs({ as: 'button', type: 'button' })`
  ${theme({
    fontFamily: 'sans',
    fontSize: 0,
    fontWeight: 'bold'
  })}
  position: absolute;
  top: 10px;
  right: 10px;
  z-index: 2;
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 14px;
  border-radius: 6px;
  border: 1px solid ${colors.black10};
  background: white;
  color: ${colors.black60};
  cursor: pointer;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
  transition: background ${transition.short}, color ${transition.short};
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }

  &:hover {
    background: ${colors.black};
    color: white;
  }

  &:focus-visible {
    outline: 2px solid ${colors.link};
    outline-offset: 2px;
  }
`

export const MarkdownContent = ({
  displayContent,
  nerdStats,
  mqlQuery,
  responseData,
  showNerdStats,
  isEditing,
  editedMarkdown,
  onEditChange,
  onSave,
  saveState
}) => (
  <Box
    css={theme({
      flex: 1,
      minHeight: 0,
      position: 'relative',
      display: 'flex',
      flexDirection: 'column'
    })}
  >
    {isEditing
      ? (
        <SaveBadge onClick={onSave} aria-label='Save changes'>
          {saveState === 'saved' ? <Check size={15} /> : <Save size={15} />}
          {saveState === 'saved' ? 'Saved' : 'Save'}
        </SaveBadge>
        )
      : null}
    {showNerdStats && nerdStats
      ? (
        <NerdStatsOverlay
          stats={nerdStats}
          mqlQuery={mqlQuery}
          responseData={responseData}
        />
        )
      : isEditing
        ? (
          <MarkdownTextarea
            value={editedMarkdown}
            onChange={e => onEditChange(e.target.value)}
            spellCheck={false}
            aria-label='Edit markdown content'
          />
          )
        : (
          <MarkdownPre>
            <code>{displayContent}</code>
          </MarkdownPre>
          )}
  </Box>
)
