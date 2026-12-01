import React from 'react'
import styled from 'styled-components'
import { borders, colors, cx, shadows, space, theme, transition } from 'theme'
import { stripProtocol } from 'helpers/strip-protocol'

export const HISTORY_LISTBOX_ID = 'recent-urls-listbox'

export const getHistoryOptionId = index => `recent-url-${index}`

const HistoryList = styled('div')`
  ${theme({ position: 'absolute', borderRadius: 4, bg: 'white' })};
  top: calc(100% + ${space[1]});
  left: 0;
  right: 0;
  border: ${borders[1]} ${colors.black20};
  overflow: hidden;
  box-shadow: ${shadows[4]};
  z-index: ${({ $zIndex }) => $zIndex};
`

const HistoryItem = styled('button')`
  ${theme({
    width: '100%',
    minWidth: '0',
    bg: 'transparent',
    p: 2,
    display: 'flex',
    alignItems: 'center',
    gap: 2,
    color: 'black70',
    fontSize: 0,
    fontFamily: 'sans'
  })};
  border: none;
  cursor: pointer;
  text-align: left;
  font-weight: 500;
  transition: background ${transition.short}, color ${transition.short};

  span {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    min-width: 0;
    flex: 1;
  }

  svg {
    flex-shrink: 0;
  }

  &:hover,
  &:focus-visible,
  &[aria-selected='true'] {
    background: ${({ $highlight }) => cx($highlight)};
    color: ${colors.black};
    outline: none;
  }

  & + & {
    border-top: ${borders[1]} ${colors.black10};
  }
`

export const HistoryDropdown = ({
  history,
  activeIndex,
  handleHistoryClick,
  highlight = 'blue0',
  zIndex = 10
}) => {
  const isNavigable = activeIndex !== undefined

  return (
    <HistoryList
      $zIndex={zIndex}
      id={isNavigable ? HISTORY_LISTBOX_ID : undefined}
      role='listbox'
      aria-label='Recent URLs'
    >
      {history.map((url, index) => (
        <HistoryItem
          key={url}
          $highlight={highlight}
          id={isNavigable ? getHistoryOptionId(index) : undefined}
          role='option'
          aria-selected={isNavigable ? index === activeIndex : undefined}
          type='button'
          onMouseDown={e => e.preventDefault()}
          onClick={() => handleHistoryClick(url)}
        >
          <svg
            width='12'
            height='12'
            viewBox='0 0 12 12'
            fill='none'
            aria-hidden='true'
          >
            <circle
              cx='5'
              cy='5'
              r='3.5'
              stroke={colors.black40}
              strokeWidth='1.3'
            />
            <path
              d='M8 8l2 2'
              stroke={colors.black40}
              strokeWidth='1.3'
              strokeLinecap='round'
            />
          </svg>
          <span>{stripProtocol(url)}</span>
        </HistoryItem>
      ))}
    </HistoryList>
  )
}
