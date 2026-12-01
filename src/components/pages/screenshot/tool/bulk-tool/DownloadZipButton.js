import { colors, theme, transition } from 'theme'
import React from 'react'
import { Download } from 'lucide-react'
import styled from 'styled-components'

import Flex from 'components/elements/Flex'
import Spinner from 'components/elements/Spinner'

const ZipButton = styled(Flex).attrs({
  as: 'button',
  type: 'button'
})`
  ${theme({
    alignItems: 'center',
    gap: '6px',
    py: '6px',
    px: '12px',
    borderRadius: 2,
    fontSize: 0,
    fontWeight: 'bold',
    fontFamily: 'sans',
    cursor: 'pointer',
    border: 0
  })}
  white-space: nowrap;
  background: linear-gradient(135deg, #ec4899 0%, #8b5cf6 100%);
  color: white;
  transition: opacity ${transition.medium}, transform ${transition.short};
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }

  &:hover:not(:disabled) {
    opacity: 0.9;
    transform: translateY(-1px);
  }

  &:disabled {
    opacity: 0.6;
    cursor: wait;
  }

  &:focus-visible {
    outline: 2px solid ${colors.link};
    outline-offset: 2px;
  }
`

export const DownloadZipButton = ({
  onDownloadZip,
  isZipping,
  disabled = false,
  children
}) => (
  <ZipButton onClick={onDownloadZip} disabled={isZipping || disabled}>
    {isZipping
      ? (
        <>
          <Spinner width='14px' height='14px' />
          Creating ZIP…
        </>
        )
      : (
        <>
          <Download size={14} />
          {children}
        </>
        )}
  </ZipButton>
)
