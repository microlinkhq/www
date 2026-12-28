import { focusRing } from 'components/elements/field-chrome'
import { breakpoints, colors, shadows, space, theme, transition } from 'theme'
import { ChevronDown } from 'lucide-react'
import styled, { css, keyframes } from 'styled-components'

const TRIGGER_PADDING_Y = '10px'
const COMPACT_PADDING_X = '12px'
const LOGO_OVERLAP = '-6px'
const POPOVER_WIDTH = '380px'
const POPOVER_WIDE_WIDTH = '600px'
const POPOVER_OFFSET = space[2]

const popIn = keyframes`
  from { opacity: 0; transform: translateY(-4px) scale(0.97) }
  to { opacity: 1; transform: none }
`

export const Root = styled.div`
  ${theme({ position: ['static', 'relative'], display: 'inline-flex' })};
`

export const Trigger = styled.button`
  cursor: pointer;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
  transition: background ${transition.short}, box-shadow ${transition.short};
  ${theme({
    display: 'inline-flex',
    alignItems: 'center',
    gap: 2,
    py: TRIGGER_PADDING_Y,
    pl: TRIGGER_PADDING_Y,
    pr: 3,
    bg: 'white',
    color: 'link',
    border: 1,
    borderColor: 'link',
    borderRadius: 3,
    fontFamily: 'sans',
    fontSize: 1,
    fontWeight: 'regular',
    whiteSpace: 'nowrap'
  })};
  ${({ $compact }) =>
    $compact &&
    theme({
      pl: [COMPACT_PADDING_X, TRIGGER_PADDING_Y],
      pr: [COMPACT_PADDING_X, 3]
    })};

  @media (hover: hover) and (pointer: fine) {
    &:hover {
      ${theme({ bg: 'blue0', color: 'link' })};
    }
  }

  &[aria-expanded='true'] {
    ${theme({ bg: 'blue0', color: 'link' })};
  }

  &:focus-visible {
    outline: none;
    box-shadow: ${focusRing(colors.link)};
  }
`

const WIDE_ONLY_INLINE = ['none', 'inline']
const WIDE_ONLY_FLEX = ['none', 'inline-flex']

export const TriggerDetail = styled.span`
  ${({ $compact }) => $compact && theme({ display: WIDE_ONLY_INLINE })};
`

export const LogoStack = styled.span`
  ${theme({ display: 'inline-flex', alignItems: 'center' })};
  ${({ $compact }) => $compact && theme({ display: WIDE_ONLY_FLEX })};

  & > img + img {
    margin-left: ${LOGO_OVERLAP};
  }
`

export const Logo = styled.img`
  ${theme({
    display: 'block',
    flex: 'none',
    bg: 'white',
    borderRadius: '50%'
  })};
  object-fit: contain;
  box-shadow: 0 0 0 2px ${colors.white};

  &[data-failed='true'] {
    visibility: hidden;
  }
`

export const Chevron = styled(ChevronDown)`
  ${theme({ color: 'link' })};
  transition: transform ${transition.short};

  [aria-expanded='true'] > & {
    transform: rotate(180deg);
  }
`

export const Popover = styled.div`
  ${theme({
    position: 'absolute',
    top: '100%',
    left: ['50%', 'auto'],
    right: ['auto', 0],
    zIndex: 3,
    display: 'flex',
    flexDirection: 'column',
    gap: 2,
    width: [POPOVER_WIDTH, POPOVER_WIDTH, POPOVER_WIDE_WIDTH],
    maxWidth: `calc(100vw - ${space[4]})`,
    mt: POPOVER_OFFSET,
    p: 2,
    bg: 'white',
    border: 1,
    borderColor: 'black10',
    borderRadius: 4,
    textAlign: 'left'
  })};
  box-shadow: ${shadows[4]};
  translate: -50% 0;
  transform-origin: top center;

  @media (min-width: ${breakpoints[0]}) {
    translate: none;
    transform-origin: top right;
  }

  @media (prefers-reduced-motion: no-preference) {
    animation: ${popIn} 160ms cubic-bezier(0.23, 1, 0.32, 1);
  }
`

const rowChrome = css`
  cursor: pointer;
  touch-action: manipulation;
  transition: background ${transition.short};
  ${theme({
    display: 'flex',
    alignItems: 'center',
    gap: 3,
    width: '100%',
    p: 2,
    bg: 'transparent',
    color: 'black',
    border: 0,
    borderRadius: 3,
    fontFamily: 'sans',
    fontSize: 1,
    fontWeight: 'regular',
    textAlign: 'left',
    textDecoration: 'none'
  })};

  &:hover {
    ${theme({ bg: 'gray1', color: 'black' })};
  }

  &:focus-visible {
    outline: none;
    box-shadow: ${focusRing(colors.link)};
  }
`

export const Row = styled.button`
  ${rowChrome}
`

export const RowGrid = styled.div`
  ${theme({
    display: 'grid',
    gridTemplateColumns: ['1fr', '1fr', 'repeat(2, minmax(0, 1fr))'],
    gap: 2
  })};
`

export const RowText = styled.span`
  ${theme({ display: 'flex', flexDirection: 'column', flex: 1, minWidth: 0 })};
`

export const RowDescription = styled.span`
  ${theme({
    fontSize: 0,
    color: 'black50',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis'
  })};
`

export const RowAction = styled.span`
  ${theme({
    display: ['inline-flex', 'inline-flex', 'none'],
    alignItems: 'center',
    gap: 1,
    flex: 'none',
    fontSize: 0,
    color: 'black50'
  })};
`

export const Footer = styled.button`
  ${rowChrome}
  ${theme({
    justifyContent: 'center',
    gap: 2,
    py: 3,
    bg: 'gray1',
    fontWeight: 'bold'
  })};

  &:hover {
    ${theme({ bg: 'gray2', color: 'black' })};
  }

  &:focus-visible {
    outline: none;
    box-shadow: ${focusRing(colors.link)};
  }

  &[data-copied='true'],
  &[data-copied='true']:hover {
    ${theme({ color: 'green8' })};
  }
`
