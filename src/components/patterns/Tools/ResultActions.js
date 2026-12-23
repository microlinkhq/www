/* global fetch */

import React, { useState } from 'react'
import { theme } from 'theme'
import { Check, Clipboard, Download, ExternalLink, Loader } from 'lucide-react'
import styled, { keyframes } from 'styled-components'

import Caps from 'components/elements/Caps'
import Flex from 'components/elements/Flex'
import Tooltip from 'components/patterns/Tooltip/Tooltip'
import { ActionButton } from 'components/patterns/Tools/ActionButton'

const FEEDBACK_MS = 1500

const spinAnimation = keyframes`
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
`

const SpinningLoader = styled(Loader)`
  animation: ${spinAnimation} 1s linear infinite;

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`

const DownloadButton = styled(ActionButton).attrs({
  as: 'button',
  type: 'button'
})``

const SECONDARY_ACTION = {
  bg: 'white',
  color: 'black80',
  border: 1,
  borderColor: 'black10',
  _hover: { bg: 'gray1', borderColor: 'black20' }
}

const downloadFile = async (fileUrl, filename) => {
  try {
    const response = await fetch(fileUrl)
    if (!response.ok) throw new Error(response.statusText)
    const blob = await response.blob()
    const blobUrl = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = blobUrl
    a.download = filename
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(blobUrl)
  } catch {
    window.open(fileUrl, '_blank', 'noopener,noreferrer')
  }
}

const useFlash = () => {
  const [isOn, setIsOn] = useState(false)
  const flash = () => {
    setIsOn(true)
    setTimeout(() => setIsOn(false), FEEDBACK_MS)
  }
  return [isOn, flash]
}

export const ResultActions = ({
  fileUrl,
  getFileName,
  openLabel,
  toClipboard,
  onDownload,
  onCopy,
  savingIcon: SavingIcon = SpinningLoader,
  confirmsCopy = true,
  children
}) => {
  const [isSaving, flashSaving] = useFlash()
  const [isCopied, flashCopied] = useFlash()

  const download = () => {
    onDownload?.()
    downloadFile(fileUrl, getFileName())
    if (SavingIcon) flashSaving()
  }

  const copy = () => {
    onCopy?.()
    toClipboard({ copy: fileUrl, text: Tooltip.TEXT.COPIED('URL') })
    if (confirmsCopy) flashCopied()
  }

  return (
    <Flex
      css={theme({
        p: 3,
        gap: 2,
        borderTop: 1,
        borderColor: 'black05',
        bg: 'white',
        flexWrap: 'wrap'
      })}
    >
      <DownloadButton
        onClick={download}
        css={theme({
          bg: 'black',
          color: 'white',
          border: 0,
          m: 0,
          fontFamily: 'inherit',
          lineHeight: 'inherit',
          _hover: { bg: 'black80' }
        })}
      >
        {isSaving ? <SavingIcon size={15} /> : <Download size={15} />}
        <Caps css={theme({ fontSize: 0 })}>
          {isSaving ? 'Saving' : 'Download'}
        </Caps>
      </DownloadButton>

      <ActionButton
        type='button'
        onClick={copy}
        css={theme({ ...SECONDARY_ACTION, width: '100%' })}
      >
        {isCopied ? <Check size={15} /> : <Clipboard size={15} />}
        <Caps css={theme({ fontSize: 0 })}>
          {isCopied ? 'Copied' : 'Copy URL'}
        </Caps>
      </ActionButton>

      <ActionButton
        href={fileUrl}
        target='_blank'
        rel='noopener noreferrer'
        aria-label={openLabel}
        css={theme(SECONDARY_ACTION)}
      >
        <ExternalLink size={15} />
        <Caps css={theme({ fontSize: 0 })}>Open</Caps>
      </ActionButton>

      {children}
    </Flex>
  )
}
