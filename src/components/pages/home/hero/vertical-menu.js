import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import { PRODUCTS, VERTICAL_ORDER } from 'data/products'
import { transition, theme, colors } from 'theme'
import React from 'react'
import styled, { css } from 'styled-components'

import { isDemoSite } from './constants'
import { PROVIDERS, ProviderGlyph } from './providers'
import {
  EASE_SMOOTH,
  MenuBadge,
  VIOLET,
  VertGlyph,
  reduceMotion
} from './primitives'

const VertMenu = styled(Box)`
  will-change: transform, opacity;

  &[data-state='pre'] {
    opacity: 0;
    transform: translateY(-8px);
    pointer-events: none;
  }
  &[data-state='open'] {
    opacity: 1;
    transform: translateY(0);
    transition: opacity 200ms ${EASE_SMOOTH}, transform 220ms ${EASE_SMOOTH};
  }
  &[data-state='closing'] {
    opacity: 0;
    transform: translateY(-6px);
    pointer-events: none;
    transition: opacity 140ms ${EASE_SMOOTH}, transform 160ms ${EASE_SMOOTH};
  }

  ${reduceMotion} {
    transition: none;
    transform: none;
  }
`

const MenuLabel = styled.span`
  ${theme({
    fontSize: 0,
    fontWeight: 'regular',
    color: 'black',
    whiteSpace: 'nowrap',
    minWidth: 0,
    overflow: 'hidden',
    textOverflow: 'ellipsis'
  })};
`

const menuItemHighlight = css`
  ${theme({
    color: 'inherit',
    bg: `color-mix(in oklch, ${colors.secondary} 6%, transparent)`
  })};
`

const MenuItem = styled(Flex)`
  cursor: pointer;
  font: inherit;
  transition: background ${transition.short};
  ${theme({
    alignItems: 'center',
    gap: 2,
    p: 2,
    borderRadius: 4,
    width: '100%',
    minWidth: 0,
    border: 0,
    textAlign: 'left',
    color: 'inherit',
    bg: 'transparent'
  })};

  &:focus-visible {
    outline-offset: -2px;
  }
  &[data-active='true'] {
    ${menuItemHighlight}
    ${MenuLabel} {
      ${theme({ fontWeight: 'bold' })};
    }
  }
  @media (hover: hover) and (pointer: fine) {
    &:hover {
      ${menuItemHighlight}
    }
  }
`

const MENU_GRID = {
  display: 'grid',
  gridTemplateColumns: 'repeat(3, minmax(0, max-content))',
  gap: '2px'
}

const SectionLabel = styled.p`
  ${theme({
    m: 0,
    mt: 2,
    pt: 3,
    px: 2,
    pb: 1,
    borderTop: 1,
    borderColor: 'gray2',
    fontSize: 0,
    color: 'gray6',
    textAlign: 'left'
  })};

  &:first-child {
    ${theme({ mt: 0, pt: 1, borderTop: 0 })};
  }
`

const CheckMark = () => (
  <svg
    width='15'
    height='15'
    viewBox='0 0 24 24'
    fill='none'
    stroke={VIOLET}
    strokeWidth='3'
    strokeLinecap='round'
    strokeLinejoin='round'
    aria-hidden='true'
    css={theme({ ml: 'auto' })}
  >
    <path d='M20 6 9 17l-5-5' />
  </svg>
)

const MenuOption = ({ active, focusable, onPick, glyph, label }) => (
  <MenuItem
    as='button'
    type='button'
    data-menuitem
    data-active={active}
    tabIndex={focusable ? 0 : -1}
    aria-current={active ? 'true' : undefined}
    onClick={e => {
      e.stopPropagation()
      onPick()
    }}
  >
    <MenuBadge>{glyph}</MenuBadge>
    <MenuLabel>{label}</MenuLabel>
    {active && <CheckMark />}
  </MenuItem>
)

export const VerticalMenu = ({
  menuRef,
  menuState,
  onMenuKeyDown,
  pickVertical,
  pickProvider,
  D
}) => (
  <Box
    ref={menuRef}
    aria-hidden={menuState !== 'open'}
    css={theme({
      position: 'absolute',
      top: 'calc(100% + 8px)',
      left: '50%',
      transform: 'translateX(-50%)',
      zIndex: 30,
      width: 'max-content',
      maxWidth: 'calc(100vw - 32px)'
    })}
  >
    <VertMenu
      data-state={menuState}
      onKeyDown={onMenuKeyDown}
      css={theme({
        maxWidth: '100%',
        bg: 'white',
        border: 1,
        borderColor: 'gray2',
        borderRadius: 5,
        boxShadow: '0 24px 48px -20px rgba(40,10,60,.35)',
        p: 2
      })}
    >
      <SectionLabel id='hero-menu-providers'>Providers</SectionLabel>
      <Box
        role='group'
        aria-labelledby='hero-menu-providers'
        css={theme(MENU_GRID)}
      >
        {PROVIDERS.map(provider => (
          <MenuOption
            key={provider.key}
            active={isDemoSite(provider.demo, D.fullUrl)}
            focusable={false}
            onPick={() => pickProvider(provider)}
            glyph={<ProviderGlyph icon={provider.icon} size={16} />}
            label={provider.label}
          />
        ))}
      </Box>
      <SectionLabel id='hero-menu-products'>Products</SectionLabel>
      <Box
        role='group'
        aria-labelledby='hero-menu-products'
        css={theme(MENU_GRID)}
      >
        {VERTICAL_ORDER.map(k => {
          const active = k === D.vertical
          return (
            <MenuOption
              key={k}
              active={active}
              focusable={active}
              onPick={() => pickVertical(k)}
              glyph={<VertGlyph vertical={k} size={16} />}
              label={PRODUCTS[k].label}
            />
          )
        })}
      </Box>
    </VertMenu>
  </Box>
)
