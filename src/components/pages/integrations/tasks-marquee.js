import { Pause, Play } from 'lucide-react'
import React, { useEffect, useRef, useState } from 'react'
import styled, { css, keyframes } from 'styled-components'

import Box from 'components/elements/Box'
import Text from 'components/elements/Text'
import { REDUCED_MOTION_MEDIA } from 'helpers/reduced-motion'
import { colors, theme } from 'theme'

export const CARD_WIDTH = 280
const SECONDS_PER_CARD = 8
const ICON_SIZE = 16

const slide = keyframes`
  to {
    transform: translateX(-50%);
  }
`

const Viewport = styled(Box)`
  ${theme({ width: '100%' })};
  overflow: hidden;
`

const Track = styled(Box)`
  display: flex;
  width: max-content;
  animation: ${slide} ${({ $duration }) => $duration}s linear infinite;
  ${({ $reverse }) =>
    $reverse &&
    css`
      animation-direction: reverse;
    `}

  ${REDUCED_MOTION_MEDIA} {
    ${theme({ rowGap: 3 })};
    width: auto;
    flex-wrap: wrap;
    justify-content: center;
    animation: none;
  }
`

const Rows = styled(Box)`
  ${theme({ width: '100%', minWidth: 0 })};

  &:hover ${Track}, &:focus-within ${Track}, &[data-paused='true'] ${Track} {
    animation-play-state: paused;
  }

  ${REDUCED_MOTION_MEDIA} {
    [data-clone='true'],
    button {
      display: none;
    }
  }
`

const Toggle = styled.button`
  ${theme({
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: 44,
    height: 44,
    mx: 'auto',
    mt: 3,
    bg: 'white',
    color: 'black60',
    border: 1,
    borderColor: 'black10',
    borderRadius: '50%'
  })};
  cursor: pointer;
  touch-action: manipulation;

  &:focus-visible {
    outline: 2px solid ${colors.link};
    outline-offset: 2px;
  }
`

const Task = ({ title, prompt, clone }) => (
  <Box
    as='li'
    data-clone={clone}
    aria-hidden={clone || undefined}
    css={theme({
      flex: 'none',
      width: CARD_WIDTH,
      mr: 3,
      p: 4,
      bg: 'black05',
      color: 'black',
      borderRadius: 3,
      textAlign: 'left'
    })}
  >
    <Text as='h3' css={theme({ m: 0, fontSize: 1, fontWeight: 'bold' })}>
      {title}
    </Text>
    <Text
      css={theme({
        m: 0,
        mt: 2,
        fontFamily: 'mono',
        fontSize: 0,
        color: 'black60'
      })}
    >
      {prompt}
    </Text>
  </Box>
)

const useOffscreen = () => {
  const ref = useRef(null)
  const [offscreen, setOffscreen] = useState(false)
  useEffect(() => {
    const Observer = globalThis.IntersectionObserver
    if (!Observer) return undefined
    const observer = new Observer(([entry]) =>
      setOffscreen(!entry.isIntersecting)
    )
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [])
  return [ref, offscreen]
}

export const TasksMarquee = ({ rows }) => {
  const [stopped, setStopped] = useState(false)
  const [ref, offscreen] = useOffscreen()
  const Icon = stopped ? Play : Pause

  return (
    <Rows ref={ref} data-paused={stopped || offscreen}>
      {rows.map((tasks, row) => (
        <Viewport key={tasks[0].title} css={theme({ mt: row ? 3 : 0 })}>
          <Track
            as='ul'
            $duration={tasks.length * SECONDS_PER_CARD}
            $reverse={row % 2 === 1}
            css={[theme({ m: 0, p: 0 }), { listStyle: 'none' }]}
          >
            {[false, true].flatMap(clone =>
              tasks.map(task => (
                <Task key={`${clone}-${task.title}`} {...task} clone={clone} />
              ))
            )}
          </Track>
        </Viewport>
      ))}
      <Toggle
        type='button'
        aria-label={stopped ? 'Play the examples' : 'Pause the examples'}
        onClick={() => setStopped(value => !value)}
      >
        <Icon size={ICON_SIZE} aria-hidden />
      </Toggle>
    </Rows>
  )
}
