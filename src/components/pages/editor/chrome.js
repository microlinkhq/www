import React from 'react'
import { theme, touchTargets } from 'theme'

import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import { SegmentedTabs } from 'components/elements/SegmentedControl/SegmentedControl'

import { ENTRY_FILE } from './shared'
import { IconClose, IconPlay, IconPlus, IconReset } from './icons'
import { PaneBar } from './pane'

const iconButtonCss = theme({
  appearance: 'none',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 2,
  bg: 'transparent',
  border: 0,
  color: 'black60',
  fontFamily: 'sans',
  fontSize: 0,
  fontWeight: 'bold',
  px: 2,
  py: 1,
  minHeight: [touchTargets.minHeight, '32px', '32px', '32px'],
  borderRadius: 2,
  cursor: 'pointer',
  '&:hover': { color: 'black', bg: 'gray1' },
  '&:focus-visible': {
    outline: '2px solid',
    outlineColor: 'link'
  },
  '&:disabled': { opacity: 0.5, cursor: 'not-allowed' }
})

export const IconButton = ({ children, ...props }) => (
  <Box as='button' type='button' css={iconButtonCss} {...props}>
    {children}
  </Box>
)

export const EDITOR_FILE_PANEL_ID = 'editor-file-panel'
export const fileTabId = name => `editor-file-tab-${encodeURIComponent(name)}`
const filePanelId = () => EDITOR_FILE_PANEL_ID

const fileOptions = names => names.map(name => ({ value: name, label: name }))

export const isClosableFile = (name, names) =>
  name !== ENTRY_FILE && names.length > 1

export const keepEditorFocus = event => {
  event.preventDefault()
}

const FileBar = ({
  files,
  activeFile,
  onSelect,
  onAdd,
  onClose,
  onReset,
  onRun,
  isRunning
}) => {
  const names = Object.keys(files)
  return (
    <PaneBar>
      <Flex
        css={theme({
          alignItems: 'center',
          gap: 1,
          flex: 1,
          minWidth: 0
        })}
      >
        <Flex
          onMouseDown={keepEditorFocus}
          css={theme({ alignItems: 'center', gap: 1, minWidth: 0 })}
        >
          <SegmentedTabs
            label='Files'
            options={fileOptions(names)}
            value={activeFile}
            onChange={onSelect}
            tabId={fileTabId}
            panelId={filePanelId}
          />
          {isClosableFile(activeFile, names) && (
            <IconButton
              aria-label={`Close ${activeFile}`}
              onClick={() => onClose(activeFile)}
            >
              <IconClose />
            </IconButton>
          )}
        </Flex>
        <IconButton aria-label='Add file' onClick={onAdd}>
          <IconPlus />
        </IconButton>
      </Flex>
      <Flex css={theme({ alignItems: 'center', gap: 1, flexShrink: 0 })}>
        <IconButton aria-label='Reset files' onClick={onReset}>
          <IconReset />
          Reset
        </IconButton>
        <IconButton
          aria-label={isRunning ? 'Running…' : 'Run the code'}
          onClick={onRun}
          disabled={isRunning}
          css={[
            iconButtonCss,
            theme({
              bg: 'black',
              color: 'white',
              px: 3,
              '&:hover': { bg: 'gray8', color: 'white' }
            })
          ]}
        >
          <IconPlay />
          Run
        </IconButton>
      </Flex>
    </PaneBar>
  )
}

export default FileBar
