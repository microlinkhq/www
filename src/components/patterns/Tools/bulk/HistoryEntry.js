import { colors, theme, transition } from 'theme'
import React from 'react'
import { X } from 'lucide-react'
import styled from 'styled-components'

import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import Text from 'components/elements/Text'

import { LAYOUT_PIVOT, MOBILE_BP } from 'components/patterns/Tools/layout'

import { formatHistoryUrl } from './format'

const HistoryRow = styled(Flex).withConfig({
  shouldForwardProp: prop => !['$active'].includes(prop)
})`
  position: relative;
  align-items: center;
  min-width: 0;
  overflow: hidden;
  ${theme({ gap: '12px', px: '12px', py: '8px', borderRadius: 2 })}
  cursor: pointer;
  background: ${({ $active }) =>
    $active ? 'rgba(59, 130, 246, 0.06)' : 'transparent'};
  border-left: 3px solid
    ${({ $active }) => ($active ? colors.link : 'transparent')};
  transition: background ${transition.medium}, border-color ${transition.medium};
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
  border-bottom: 1px solid ${colors.black05};

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }

  &:hover {
    background: ${({ $active }) =>
      $active ? 'rgba(59, 130, 246, 0.08)' : 'rgba(0, 0, 0, 0.03)'};
  }

  &:focus-visible {
    outline: 2px solid ${colors.link};
    outline-offset: -2px;
  }

  &:last-child {
    border-bottom: none;
  }

  @media (min-width: ${MOBILE_BP}px) {
    border-bottom: none;
    border-right: 1px solid ${colors.black05};

    &:nth-child(2n) {
      border-right: none;
    }

    &:nth-child(n + 3) {
      border-top: 1px solid ${colors.black05};
    }
  }

  @media (min-width: ${LAYOUT_PIVOT}px) {
    border-right: 1px solid ${colors.black05};

    &:nth-child(2n) {
      border-right: 1px solid ${colors.black05};
    }

    &:nth-child(3n) {
      border-right: none;
    }

    &:nth-child(n + 3) {
      border-top: none;
    }

    &:nth-child(n + 4) {
      border-top: 1px solid ${colors.black05};
    }
  }
`

const HistoryRowThumb = styled(Box)`
  flex-shrink: 0;
  width: 44px;
  height: 44px;
  border-radius: 6px;
  overflow: hidden;
  border: 1px solid ${colors.black10};
  background: ${colors.black0125};

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }
`

const RowDeleteButton = styled(Box).attrs({
  as: 'button',
  type: 'button'
})`
  flex-shrink: 0;
  width: 24px;
  height: 24px;
  min-height: 24px;
  border-radius: 50%;
  background: transparent;
  color: ${colors.black30};
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity ${transition.short}, color ${transition.short},
    background ${transition.short};
  padding: 0;
  margin-left: auto;

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }

  ${HistoryRow}:hover &,
  ${HistoryRow}:focus-within & {
    opacity: 1;
  }

  &:hover {
    color: white;
    background: rgba(220, 38, 38, 0.85);
  }

  &:focus-visible {
    opacity: 1;
    outline: 2px solid ${colors.link};
    outline-offset: 1px;
  }

  @media (max-width: ${MOBILE_BP - 1}px) {
    opacity: 1;
  }
`

const HistoryRowCheckbox = styled.input.attrs({ type: 'checkbox' })`
  width: 16px;
  height: 16px;
  min-width: 16px;
  cursor: pointer;
  accent-color: ${colors.link};
  margin: 0;
  flex-shrink: 0;

  @media (max-width: ${MOBILE_BP - 1}px) {
    width: 20px;
    height: 20px;
    min-width: 20px;
  }
`

export const HistoryEntry = ({
  entry,
  itemName,
  previewName,
  thumbnail,
  isActive,
  isSelected,
  disabled,
  onSelect,
  onDelete,
  onToggleSelect,
  className,
  style,
  children
}) => (
  <HistoryRow
    role='listitem'
    $active={isActive}
    tabIndex={disabled ? -1 : 0}
    aria-label={`Load ${itemName} of ${entry.settings.url}`}
    onClick={() => !disabled && onSelect(entry)}
    onKeyDown={e => {
      if (!disabled && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault()
        onSelect(entry)
      }
    }}
    className={className}
    style={style}
  >
    <HistoryRowCheckbox
      checked={isSelected}
      onClick={e => e.stopPropagation()}
      onChange={() => onToggleSelect(entry.id)}
      aria-label={`Select ${itemName} of ${entry.settings.url}`}
    />
    <HistoryRowThumb>
      <img
        src={thumbnail}
        alt={`${previewName} of ${entry.settings.url}`}
        loading='lazy'
        draggable='false'
      />
    </HistoryRowThumb>
    <Box css={{ flex: 1, minWidth: 0 }}>
      <Text
        css={theme({
          fontSize: '13px',
          fontFamily: 'sans',
          color: isActive ? 'link' : 'black80',
          fontWeight: isActive ? 'bold' : 'regular',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap'
        })}
        title={entry.settings.url}
      >
        {formatHistoryUrl(entry.settings.url)}
      </Text>
      <Text
        css={theme({
          fontSize: '11px',
          color: 'black30',
          fontFamily: 'sans',
          pt: '2px'
        })}
      >
        {children}
      </Text>
    </Box>
    <RowDeleteButton
      aria-label={`Delete ${itemName} of ${entry.settings.url}`}
      disabled={disabled || undefined}
      onClick={e => {
        e.stopPropagation()
        if (!disabled) onDelete(entry.id)
      }}
    >
      <X size={14} />
    </RowDeleteButton>
  </HistoryRow>
)
