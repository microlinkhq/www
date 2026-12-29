import { REDUCED_MOTION_MEDIA } from 'helpers/reduced-motion'
import { riseIn } from 'helpers/rise-in'
import { theme, timings } from 'theme'
import React, { useEffect, useRef, useState } from 'react'
import styled from 'styled-components'

import { aloneScript } from './alone-script'
import { AloneView } from './alone-view'
import { BotResult } from './bot-result'
import { MicrolinkSwitch } from './microlink-switch'
import { useReplyDelay } from './use-reply-delay'

const WINDOW_LAYER = 20
const BUBBLE_ENTER_MS = 280
const WINDOW_MAX_WIDTH = '600px'
const THREAD_HEIGHT = '560px'
const THREAD_MAX_WIDTH = '720px'

const Window = styled.div`
  ${theme({
    position: 'relative',
    zIndex: WINDOW_LAYER,
    display: 'flex',
    flexDirection: 'column',
    width: '100%',
    maxWidth: WINDOW_MAX_WIDTH,
    mx: 'auto',
    mt: [4, 4, 4, 0],
    textAlign: 'left'
  })};
`

const Thread = styled.div`
  overscroll-behavior: contain;
  ${theme({
    display: 'flex',
    flexDirection: 'column',
    rowGap: 3,
    width: '100%',
    maxWidth: THREAD_MAX_WIDTH,
    mx: 'auto',
    py: 3,
    height: ['auto', 'auto', 'auto', THREAD_HEIGHT],
    minHeight: ['320px', '320px', '320px', 0],
    overflowY: 'auto'
  })};
`

const Turn = styled.div`
  ${theme({ display: 'flex', flexDirection: 'column', rowGap: 3 })};
`

const Bubble = styled.div`
  overflow-wrap: anywhere;
  animation: ${riseIn} ${BUBBLE_ENTER_MS}ms ${timings.short} both;

  ${REDUCED_MOTION_MEDIA} {
    animation: none;
  }

  ${theme({
    alignSelf: 'flex-end',
    maxWidth: '85%',
    px: 3,
    py: 2,
    borderRadius: 5,
    bg: 'link',
    color: 'white',
    fontSize: 1,
    lineHeight: 2
  })};
`

const ComposerSlot = styled.div`
  ${theme({
    width: '100%',
    maxWidth: THREAD_MAX_WIDTH,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-end',
    rowGap: 1,
    mx: 'auto'
  })};
`

const useTurnId = run => {
  const [turn, setTurn] = useState({ run, id: 0 })
  if (turn.run !== run) {
    const next = { run, id: turn.id + 1 }
    setTurn(next)
    return next.id
  }
  return turn.id
}

export const Conversation = ({ asked, req, enabled, onToggle, children }) => {
  const turnId = useTurnId(req.D)
  const replied = useReplyDelay(req.D)
  const threadRef = useRef(null)

  useEffect(() => {
    if (threadRef.current) threadRef.current.scrollTop = 0
  }, [req.D])

  return (
    <Window
      role='group'
      aria-label='AI agent demo'
      data-mode={enabled ? 'microlink' : 'alone'}
    >
      <Thread ref={threadRef} aria-live='polite'>
        <Turn key={turnId}>
          <Bubble>{asked}</Bubble>
          {enabled
            ? (
              <BotResult req={req} replied={replied} />
              )
            : (
              <AloneView script={aloneScript(req.D, asked)} />
              )}
        </Turn>
      </Thread>
      <ComposerSlot>
        {children}
        <MicrolinkSwitch enabled={enabled} onToggle={onToggle} />
      </ComposerSlot>
    </Window>
  )
}
