import { colors, theme } from 'theme'
import React from 'react'
import { Check, Clipboard, Download, Pen, X } from 'lucide-react'

import Caps from 'components/elements/Caps'
import Flex from 'components/elements/Flex'

import { NerdStatsToggle } from 'components/patterns/NerdStats/NerdStats'

import { ActionButton } from 'components/pages/screenshot/preview-display-states'

import { SpinningLoader } from '../spinning-loader'

export const MarkdownActions = ({
  handleCopy,
  copied,
  handleDownload,
  downloaded,
  onToggleEdit,
  isEditing,
  nerdStats,
  showNerdStats,
  onToggleNerdStats
}) => (
  <Flex
    css={theme({
      p: 3,
      gap: 2,
      flexShrink: 0,
      flexWrap: 'wrap'
    })}
    style={{
      borderTop: `1px solid ${colors.black05}`,
      background: '#fafafa'
    }}
  >
    <ActionButton
      as='button'
      type='button'
      onClick={handleCopy}
      css={theme({
        bg: 'black',
        color: 'white',
        _hover: { bg: 'black80' }
      })}
    >
      {copied ? <Check size={15} /> : <Clipboard size={15} />}
      <Caps css={theme({ fontSize: 0 })}>{copied ? 'Copied' : 'Copy'}</Caps>
    </ActionButton>

    <ActionButton
      as='button'
      type='button'
      onClick={handleDownload}
      css={theme({
        bg: 'white',
        color: 'black80',
        border: 1,
        borderColor: 'black10',
        _hover: { bg: 'gray1', borderColor: 'black20' }
      })}
    >
      {downloaded ? <SpinningLoader size={15} /> : <Download size={15} />}
      <Caps css={theme({ fontSize: 0 })}>
        {downloaded ? 'Saving' : 'Download'}
      </Caps>
    </ActionButton>

    <ActionButton
      as='button'
      type='button'
      onClick={onToggleEdit}
      css={theme({
        bg: isEditing ? 'black' : 'white',
        color: isEditing ? 'white' : 'black80',
        border: 1,
        borderColor: isEditing ? 'black' : 'black10',
        _hover: isEditing
          ? { bg: 'black80' }
          : { bg: 'gray1', borderColor: 'black20' }
      })}
    >
      {isEditing ? <X size={15} /> : <Pen size={15} />}
      <Caps css={theme({ fontSize: 0 })}>{isEditing ? 'Stop' : 'Edit'}</Caps>
    </ActionButton>

    {nerdStats
      ? (
        <NerdStatsToggle active={showNerdStats} onClick={onToggleNerdStats} />
        )
      : null}
  </Flex>
)
