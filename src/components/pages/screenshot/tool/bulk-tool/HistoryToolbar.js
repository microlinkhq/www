import { colors, theme, transition } from 'theme'
import React from 'react'
import { Trash } from 'lucide-react'
import styled from 'styled-components'

import Flex from 'components/elements/Flex'
import Text from 'components/elements/Text'

import { CheckboxField } from 'components/pages/screenshot/tool/settings'

import { DownloadZipButton } from './DownloadZipButton'

const DeleteSelectedButton = styled(Flex).attrs({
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
    border: 1,
    borderColor: 'black10'
  })}
  white-space: nowrap;
  background: white;
  color: ${colors.black60};
  transition: color ${transition.short}, border-color ${transition.short},
    background ${transition.short};
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }

  &:hover:not(:disabled) {
    color: #dc2626;
    border-color: #dc2626;
    background: #fef2f2;
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  &:focus-visible {
    outline: 2px solid ${colors.link};
    outline-offset: 2px;
  }
`

export const HistoryToolbar = ({
  itemsName,
  entriesCount,
  selectedCount,
  confirmingDelete,
  setConfirmingDelete,
  confirmingStyle,
  disabled,
  onSelectAll,
  onDeselectAll,
  onDownloadZip,
  onDeleteSelected,
  isZipping
}) => {
  const allSelected = selectedCount === entriesCount
  const someSelected = selectedCount > 0

  return (
    <Flex
      css={theme({
        alignItems: 'center',
        justifyContent: 'space-between',
        pb: 2,
        gap: 2
      })}
    >
      <CheckboxField label='Select all' fontSize={0} labelColor='black60'>
        <input
          type='checkbox'
          checked={allSelected}
          ref={el => {
            if (el) el.indeterminate = someSelected && !allSelected
          }}
          onChange={() => (allSelected ? onDeselectAll() : onSelectAll())}
        />
      </CheckboxField>
      {someSelected && (
        <Flex css={theme({ alignItems: 'center', gap: 2 })}>
          <Text
            css={theme({
              fontSize: '11px',
              color: 'black40',
              fontFamily: 'sans',
              fontVariantNumeric: 'tabular-nums'
            })}
          >
            {selectedCount} selected
          </Text>
          <DeleteSelectedButton
            onClick={() => {
              if (confirmingDelete) {
                setConfirmingDelete(false)
                onDeleteSelected()
              } else {
                setConfirmingDelete(true)
              }
            }}
            disabled={disabled}
            aria-label={
              confirmingDelete
                ? `Confirm deletion of ${selectedCount} ${itemsName}`
                : `Delete ${selectedCount} selected ${itemsName}`
            }
            style={confirmingDelete ? confirmingStyle : undefined}
          >
            <Trash size={14} />
            {confirmingDelete ? 'Are you sure?' : 'Delete'}
          </DeleteSelectedButton>
          <DownloadZipButton
            onDownloadZip={onDownloadZip}
            isZipping={isZipping}
            disabled={disabled}
          >
            Download ZIP
          </DownloadZipButton>
        </Flex>
      )}
    </Flex>
  )
}
