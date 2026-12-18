import React, { useEffect, useRef, useState } from 'react'
import styled, { css, keyframes } from 'styled-components'

import Box from 'components/elements/Box'
import Text from 'components/elements/Text'
import { focusRing } from 'components/elements/field-chrome'
import {
  CopyStatusIcon,
  useCopyField
} from 'components/pages/integrations/copy-field'
import { REDUCED_MOTION_MEDIA } from 'helpers/reduced-motion'
import { visuallyHiddenCss } from 'helpers/visually-hidden'
import { colors, theme, transition } from 'theme'

export const CARD_WIDTH = 280
const SECONDS_PER_CARD = 8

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
    [data-clone='true'] {
      display: none;
    }
  }
`

const CopyOverlay = styled.button`
  ${theme({
    position: 'absolute',
    display: 'flex',
    alignItems: 'flex-start',
    justifyContent: 'flex-end',
    width: '100%',
    height: '100%',
    p: 3,
    m: 0,
    border: 0,
    borderRadius: 3,
    bg: 'transparent'
  })};
  top: 0;
  left: 0;
  cursor: pointer;
  touch-action: manipulation;

  > span {
    opacity: 0;
    transition: opacity ${transition.short};
  }

  &:hover > span,
  &:focus-visible > span,
  &[data-copied='true'] > span {
    opacity: 1;
  }

  &:focus-visible {
    outline: none;
    box-shadow: ${focusRing(colors.link)};
  }

  @media (hover: none) {
    > span {
      opacity: 1;
    }
  }
`

const CopyPrompt = ({ title, prompt, clone }) => {
  const [copied, copy] = useCopyField({ value: prompt })
  return (
    <>
      <CopyOverlay
        type='button'
        aria-label={`Copy prompt: ${title}`}
        tabIndex={clone ? -1 : undefined}
        data-copied={copied}
        onClick={copy}
      >
        <CopyStatusIcon copied={copied} />
      </CopyOverlay>
      <span role='status' aria-live='polite' css={visuallyHiddenCss}>
        {copied ? `Copied prompt: ${title}` : ''}
      </span>
    </>
  )
}

const TaskCard = styled(Box)`
  ${theme({ position: 'relative' })};
  transition: border-color ${transition.short};

  &:hover {
    ${theme({ borderColor: 'link' })};
  }
`

const resetScroll = ({ currentTarget, relatedTarget }) => {
  if (!currentTarget.contains(relatedTarget)) currentTarget.scrollLeft = 0
}

const Task = ({ title, prompt, clone }) => (
  <TaskCard
    as='li'
    data-clone={clone}
    aria-hidden={clone || undefined}
    css={theme({
      flex: 'none',
      width: CARD_WIDTH,
      mr: 3,
      p: 4,
      bg: 'white',
      color: 'black',
      border: 1,
      borderColor: 'black10',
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
    <CopyPrompt title={title} prompt={prompt} clone={clone} />
  </TaskCard>
)

const useOffscreen = () => {
  const ref = useRef(null)
  const [offscreen, setOffscreen] = useState(false)
  useEffect(() => {
    const Observer = globalThis.IntersectionObserver
    if (!Observer) return undefined
    const observer = new Observer(entries =>
      setOffscreen(!entries.at(-1).isIntersecting)
    )
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [])
  return [ref, offscreen]
}

export const TasksMarquee = ({ rows }) => {
  const [ref, offscreen] = useOffscreen()

  return (
    <Rows ref={ref} data-paused={offscreen}>
      {rows.map((tasks, row) => (
        <Viewport
          key={tasks[0].title}
          css={theme({ mt: row ? 3 : 0 })}
          onBlur={resetScroll}
        >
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
    </Rows>
  )
}
