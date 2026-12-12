import { REDUCED_MOTION_MEDIA } from 'helpers/reduced-motion'
import { colors, space, theme, touchTargets, transition } from 'theme'
import { rgba } from 'polished'
import styled, { css, keyframes } from 'styled-components'

export const TOOLBAR_HEIGHT = '57px'
export const ADDRESS_MAX_WIDTH = '640px'
export const ADDRESS_RADIUS = '10px'
export const ADDRESS_LINE_HEIGHT = '30px'

const ACTION_SIZE = '32px'
const RELOAD_RADIUS = '8px'

export const frosted = css`
  backdrop-filter: saturate(180%) blur(${space[2]});
  -webkit-backdrop-filter: saturate(180%) blur(${space[2]});
`

export const WINDOW_FRAME = {
  border: 1,
  borderColor: 'gray2',
  borderRadius: 5,
  bg: 'white',
  boxShadow: '0 24px 60px -40px rgba(40, 10, 60, 0.35)'
}

export const TOOLBAR_LAYOUT = {
  height: TOOLBAR_HEIGHT,
  display: 'grid',
  gridTemplateColumns: [
    'minmax(0, 1fr) auto',
    `1fr minmax(0, ${ADDRESS_MAX_WIDTH}) 1fr`,
    `1fr minmax(0, ${ADDRESS_MAX_WIDTH}) 1fr`,
    `1fr minmax(0, ${ADDRESS_MAX_WIDTH}) 1fr`
  ],
  alignItems: 'center',
  columnGap: 2,
  px: [2, 3, 3, 3],
  bg: 'white80',
  borderBottom: 1,
  borderBottomColor: 'black05',
  borderTopLeftRadius: 5,
  borderTopRightRadius: 5
}

export const DOCK_CLEARANCE = '64px'

export const NavSlot = styled.div`
  ${theme({ display: 'flex', justifySelf: 'start' })};
`

export const ActionsSlot = styled.div`
  ${theme({
    display: 'flex',
    alignItems: 'center',
    gap: 1,
    justifySelf: 'end'
  })};
`

export const addressFocus = css`
  ${theme({
    bg: 'white',
    borderColor: rgba(colors.grape7, 0.45),
    boxShadow: `0 0 6px 3px ${rgba(colors.grape7, 0.14)}`
  })};
`

export const addressField = css`
  transition: background-color ${transition.short},
    border-color ${transition.short}, box-shadow ${transition.short};
  ${theme({
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    gap: 1,
    width: '100%',
    minWidth: 0,
    bg: 'gray1',
    border: 1,
    borderColor: 'transparent',
    borderRadius: ADDRESS_RADIUS,
    px: 1,
    py: '2px',
    boxShadow: `0 0 6px 0 ${rgba(colors.grape7, 0)}`,
    textAlign: 'left'
  })};

  ${REDUCED_MOTION_MEDIA} {
    transition: none;
  }
`

export const HeaderAction = styled.button`
  cursor: pointer;
  touch-action: manipulation;
  transition: color ${transition.short};
  ${theme({
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: [touchTargets.minHeight, ACTION_SIZE, ACTION_SIZE, ACTION_SIZE],
    height: ACTION_SIZE,
    p: 0,
    border: 0,
    bg: 'transparent',
    color: 'black60',
    borderRadius: 3
  })};

  @media (hover: hover) and (pointer: fine) {
    &:hover {
      ${theme({ color: 'black', bg: 'black05' })};
    }
  }
`

const spin = keyframes`
  to { transform: rotate(360deg) }
`

export const ReloadButton = styled.button`
  cursor: pointer;
  touch-action: manipulation;
  transition: color ${transition.short}, background-color ${transition.short};
  ${theme({
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    width: [touchTargets.minHeight, ACTION_SIZE, ACTION_SIZE, ACTION_SIZE],
    height: ACTION_SIZE,
    p: 0,
    border: 0,
    borderRadius: RELOAD_RADIUS,
    bg: 'transparent',
    color: 'black60'
  })};

  @media (hover: hover) and (pointer: fine) {
    &:not(:disabled):hover {
      ${theme({ bg: 'black05', color: 'black' })};
    }
  }

  &:disabled {
    cursor: default;
    ${theme({ color: 'black20' })};
  }

  &[aria-busy='true'] {
    ${theme({ color: 'secondary' })};
  }

  &[aria-busy='true'] svg {
    animation: ${spin} 900ms linear infinite;
  }

  ${REDUCED_MOTION_MEDIA} {
    &[aria-busy='true'] svg {
      animation: none;
    }
  }
`

export const TabsDock = styled.div`
  ${frosted}
  ${theme({
    position: 'absolute',
    right: [2, 3, 3, 3],
    bottom: [2, 3, 3, 3],
    zIndex: 4,
    maxWidth: `calc(100% - ${space[3]})`,
    overflowX: 'auto',
    bg: 'white80',
    borderRadius: 3,
    boxShadow: '0 8px 24px -12px rgba(40, 10, 60, 0.35)'
  })};
`
