import React, { useRef } from 'react'
import styled from 'styled-components'

import Flex from 'components/elements/Flex'
import { clientById } from 'helpers/agent-clients'
import { REDUCED_MOTION_MEDIA } from 'helpers/reduced-motion'
import { visuallyHiddenCss } from 'helpers/visually-hidden'
import { theme } from 'theme'

import { ClientLogo } from './client-card'

const STACKED_LOGO_SIZE = 40
const STACK_OVERLAP = '-10px'

export const CODING_AGENTS = [
  { label: 'Claude Code', domain: 'claude.ai' },
  { label: 'Codex', domain: 'chatgpt.com' },
  { label: 'Cursor', domain: 'cursor.com', logo: '/images/agents/cursor.svg' },
  clientById('hermes'),
  clientById('openclaw')
]

const LIFT_PX = -4
const LIFT_FALLOFF = 0.45
const ACTIVE_SCALE = 1.05
const EASE_UP = 'cubic-bezier(0.22, 1, 0.36, 1)'
const EASE_RETURN = 'cubic-bezier(0.34, 3.85, 0.64, 1)'

const Avatar = styled.li`
  ${theme({ display: 'flex', ml: STACK_OVERLAP })};
  transform: translateY(var(--shift, 0px)) scale(var(--scale-active, 1));
  transition: transform 320ms ${EASE_UP};

  ${REDUCED_MOTION_MEDIA} {
    transform: none;
    transition: none;
  }
`

export const liftFor = (index, active) =>
  active === null
    ? { shift: 0, scale: 1 }
    : {
        shift: LIFT_PX * LIFT_FALLOFF ** Math.abs(index - active),
        scale: index === active ? ACTIVE_SCALE : 1
      }

export const easeFor = active => (active === null ? EASE_RETURN : EASE_UP)

const useGroupLift = () => {
  const ref = useRef(null)
  const lift = active => {
    Array.from(ref.current.children).forEach((node, index) => {
      const { shift, scale } = liftFor(index, active)
      node.style.transitionTimingFunction = easeFor(active)
      node.style.setProperty('--shift', `${shift}px`)
      node.style.setProperty('--scale-active', scale)
    })
  }
  return [ref, lift]
}

export const AgentLogos = () => {
  const [ref, lift] = useGroupLift()
  return (
    <Flex
      ref={ref}
      as='ul'
      onPointerLeave={() => lift(null)}
      css={theme({ m: 0, mt: 2, p: 0, pl: '10px' })}
    >
      {CODING_AGENTS.map((agent, index) => (
        <Avatar
          key={agent.label}
          title={agent.label}
          onPointerEnter={() => lift(index)}
        >
          <ClientLogo client={agent} size={STACKED_LOGO_SIZE} />
          <span css={visuallyHiddenCss}>{agent.label}</span>
        </Avatar>
      ))}
    </Flex>
  )
}
