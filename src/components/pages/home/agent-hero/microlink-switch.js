import { Link } from 'components/elements/Link'
import { Microlink } from 'components/logos'
import { REDUCED_MOTION_MEDIA } from 'helpers/reduced-motion'
import { colors, theme, transition } from 'theme'
import React from 'react'
import styled from 'styled-components'

const LOGO_HEIGHT = '24px'
const TRACK_WIDTH = '40px'
const TRACK_HEIGHT = '24px'
const THUMB_SIZE = '18px'
const THUMB_INSET = '3px'
const THUMB_TRAVEL = '16px'

const Track = styled.span`
  width: ${TRACK_WIDTH};
  height: ${TRACK_HEIGHT};
  ${theme({
    position: 'relative',
    flexShrink: 0,
    borderRadius: '999px',
    bg: 'gray4'
  })};

  &::after {
    content: '';
    top: ${THUMB_INSET};
    left: ${THUMB_INSET};
    width: ${THUMB_SIZE};
    height: ${THUMB_SIZE};
    ${theme({
      position: 'absolute',
      borderRadius: '50%',
      bg: 'white'
    })};
  }

  @media (prefers-reduced-motion: no-preference) {
    &::after {
      transition: transform ${transition.short};
    }
  }
`

const Logo = styled(Microlink)`
  height: ${LOGO_HEIGHT};
  width: auto;
  ${theme({ flexShrink: 0 })};
`

const Status = styled.span`
  ${theme({
    display: ['none', 'inline', 'inline', 'inline'],
    fontWeight: 'regular',
    color: 'black50'
  })};

  &[data-connected='true'] {
    ${theme({ color: 'link' })};
  }
`

const Connector = styled.div`
  ${theme({
    display: 'inline-flex',
    alignItems: 'center',
    columnGap: 2,
    fontSize: 0,
    fontWeight: 'bold',
    whiteSpace: 'nowrap'
  })};
`

const Switch = styled.button`
  appearance: none;
  font: inherit;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
  ${theme({
    display: 'inline-flex',
    alignItems: 'center',
    columnGap: 2,
    minHeight: '44px',
    p: 0,
    border: 0,
    bg: 'transparent',
    color: 'black80',
    fontSize: 0,
    fontWeight: 'bold',
    whiteSpace: 'nowrap',
    cursor: 'pointer'
  })};

  &[aria-checked='true'] ${Track} {
    background: ${colors.link};
  }

  &[aria-checked='true'] ${Track}::after {
    transform: translateX(${THUMB_TRAVEL});
  }

  &:focus-visible ${Track} {
    outline: 2px solid ${colors.link};
    outline-offset: 2px;
  }

  ${REDUCED_MOTION_MEDIA} {
    ${Track}::after {
      transition: none;
    }
  }
`

export const MicrolinkSwitch = ({ enabled, onToggle }) => (
  <Connector>
    <Logo alt='' aria-hidden='true' />
    <Link href='/integrations'>Microlink MCP</Link>
    <Switch
      type='button'
      role='switch'
      aria-label='Microlink MCP'
      aria-checked={enabled}
      onClick={onToggle}
    >
      <Track aria-hidden='true' />
      <Status data-connected={enabled}>
        {enabled ? 'Connected' : 'Not connected'}
      </Status>
    </Switch>
  </Connector>
)
