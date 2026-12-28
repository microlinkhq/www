import { Minus, Plus } from 'lucide-react'
import React from 'react'
import styled from 'styled-components'

import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import Text from 'components/elements/Text'
import LucideIcon from 'components/icons/Lucide'
import { colors, space, theme, transition } from 'theme'

import { ApiPanel } from './api-panel'
import { FreePrice } from './price'

const TILE_SIZE = '40px'

const Trigger = styled.button`
  ${theme({
    display: 'flex',
    alignItems: 'flex-start',
    gap: [2, 3, 3, 3],
    width: '100%',
    minWidth: 0,
    px: 0,
    py: 3,
    border: 0,
    borderRadius: 3,
    bg: 'transparent',
    color: 'black',
    textAlign: 'left',
    cursor: 'pointer'
  })};
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;

  [data-api-name] {
    transition: color ${transition.short};
  }

  @media (hover: hover) and (pointer: fine) {
    &:hover [data-api-name] {
      ${theme({ color: 'link' })};
    }
  }

  &:focus-visible {
    outline: 2px solid ${colors.link};
    outline-offset: 2px;
  }
`

const Tile = styled(Flex)`
  ${theme({
    width: TILE_SIZE,
    height: TILE_SIZE,
    mt: 1,
    flexShrink: 0,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 3
  })};
  background: ${({ $tile }) => $tile.bg};
  color: ${({ $tile }) => $tile.color};
`

const ProductIcon = ({ icon: Icon, tile }) => (
  <Tile as='span' aria-hidden='true' $tile={tile}>
    <Icon width='20px' height='20px' />
  </Tile>
)

export const ApiRow = ({ api, isOpen, onToggle }) => {
  const { id, label, description, icon, tile } = api
  const panelId = `api-${id}`
  const nameId = `${panelId}-name`
  const detailsId = `${panelId}-details`
  const priceId = `${panelId}-price`

  return (
    <Box
      as='li'
      css={theme({
        minWidth: 0,
        scrollMarginTop: space[5],
        borderBottom: 1,
        borderBottomColor: 'black10'
      })}
    >
      <Text as='h4' css={theme({ fontSize: 'inherit' })}>
        <Trigger
          type='button'
          aria-labelledby={nameId}
          aria-describedby={`${detailsId} ${priceId}`}
          aria-expanded={isOpen}
          aria-controls={panelId}
          onClick={event => onToggle(id, event.currentTarget)}
        >
          <ProductIcon icon={icon} tile={tile} />
          <Box as='span' css={theme({ flex: 1, minWidth: 0 })}>
            <Text
              as='span'
              id={nameId}
              data-api-name=''
              css={theme({
                display: 'block',
                fontWeight: 'bold',
                lineHeight: 1
              })}
            >
              {label}
            </Text>
            <Text
              as='span'
              id={detailsId}
              css={theme({
                display: 'block',
                pt: 1,
                fontSize: [0, 0, 1, 1],
                lineHeight: 1,
                color: 'black60'
              })}
            >
              {description}
            </Text>
          </Box>
          <FreePrice id={priceId} />
          <LucideIcon
            aria-hidden='true'
            icon={isOpen ? Minus : Plus}
            size={1}
            color='black60'
            css={theme({ height: TILE_SIZE, mt: 1 })}
          />
        </Trigger>
      </Text>
      <div id={panelId} hidden={!isOpen}>
        {isOpen && <ApiPanel {...api} />}
      </div>
    </Box>
  )
}
