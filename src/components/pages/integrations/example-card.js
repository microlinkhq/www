import React, { useCallback, useRef } from 'react'

import Box from 'components/elements/Box'
import CodeCopy from 'components/elements/Codecopy'
import Flex from 'components/elements/Flex'
import InputIcon from 'components/elements/Input/InputIcon'
import Text from 'components/elements/Text'
import { CONNECT_INSTRUCTIONS } from 'helpers/agent-setup'
import { theme } from 'theme'

const OPEN_IN = [
  {
    name: 'Claude',
    domain: 'claude.ai',
    href: prompt => `https://claude.ai/new?q=${encodeURIComponent(prompt)}`
  },
  {
    name: 'ChatGPT',
    domain: 'chatgpt.com',
    href: prompt => `https://chatgpt.com/?q=${encodeURIComponent(prompt)}`
  }
]

export const buildLaunchPrompt = (task, tool) =>
  [
    `Use the Microlink MCP server (the \`microlink_${tool}\` tool) to do this:`,
    '',
    task,
    '',
    `If Microlink is not connected yet, ${CONNECT_INSTRUCTIONS}`
  ].join('\n')

const TILT_MAX = 10

const REDUCED_MOTION = '(prefers-reduced-motion: reduce)'

export const canTilt = event =>
  (!event.pointerType || event.pointerType === 'mouse') &&
  !window.matchMedia(REDUCED_MOTION).matches

export const ExampleCard = ({ example, delay }) => {
  const wrapRef = useRef(null)
  const cardRef = useRef(null)

  const handleMove = useCallback(e => {
    if (!canTilt(e)) return
    const wrap = wrapRef.current
    const card = cardRef.current
    const r = wrap.getBoundingClientRect()
    const px = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width))
    const py = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height))
    wrap.classList.add('is-hover')
    card.classList.add('is-tilting')
    card.style.setProperty(
      '--tilt-ry',
      ((px - 0.5) * TILT_MAX).toFixed(2) + 'deg'
    )
    card.style.setProperty(
      '--tilt-rx',
      ((0.5 - py) * TILT_MAX).toFixed(2) + 'deg'
    )
    card.style.setProperty('--tilt-gx', (px * 100).toFixed(1) + '%')
    card.style.setProperty('--tilt-gy', (py * 100).toFixed(1) + '%')
  }, [])

  const handleLeave = useCallback(() => {
    const wrap = wrapRef.current
    const card = cardRef.current
    wrap.classList.remove('is-hover')
    card.classList.remove('is-tilting')
    card.style.setProperty('--tilt-rx', '0deg')
    card.style.setProperty('--tilt-ry', '0deg')
  }, [])

  const launchPrompt = buildLaunchPrompt(example.prompt, example.tool)

  return (
    <Box
      ref={wrapRef}
      className='ex-tilt'
      data-span={example.span}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      style={{ animationDelay: `${delay}ms` }}
    >
      <Flex
        ref={cardRef}
        className='ex-card'
        style={{ '--card-accent': example.accent }}
        css={theme({
          flexDirection: 'column',
          height: '100%',
          borderRadius: '12px',
          py: '22px',
          px: '24px',
          backgroundColor: 'white',
          border: 1,
          borderColor: 'black10'
        })}
      >
        <Flex css={theme({ alignItems: 'center', gap: 2, mb: 3 })}>
          <Box
            className='ex-ball'
            css={theme({
              backgroundColor: 'var(--card-accent)',
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              flexShrink: 0
            })}
          />
          <Text
            className='ex-tool'
            css={theme({
              fontFamily: 'mono',
              fontSize: '13px',
              color: 'black70'
            })}
          >
            {example.tool}
          </Text>
          <Flex
            className='ex-actions'
            css={theme({ ml: 'auto', alignItems: 'center', gap: '10px' })}
          >
            {OPEN_IN.map(client => (
              <a
                key={client.name}
                className='ex-open'
                href={client.href(launchPrompt)}
                target='_blank'
                rel='noopener noreferrer'
                aria-label={`Open this ${example.tool} prompt in ${client.name}`}
                title={`Open in ${client.name}`}
              >
                <InputIcon width='15px' height='15px' query={client.domain} />
              </a>
            ))}
            <div className='ex-copy'>
              <CodeCopy text={launchPrompt} />
            </div>
          </Flex>
        </Flex>
        <Text
          css={theme({
            fontSize: '17px',
            fontWeight: 'regular',
            color: 'black80',
            lineHeight: 1.5,
            mb: 3,
            flex: 1,
            letterSpacing: '-0.01em'
          })}
        >
          &ldquo;{example.prompt}&rdquo;
        </Text>
        <Text
          css={theme({
            fontSize: '13px',
            color: 'black40',
            lineHeight: 1,
            borderTop: 1,
            borderTopColor: 'black10',
            pt: '12px'
          })}
        >
          {example.result}
        </Text>
        <span className='ex-glare' aria-hidden='true' />
      </Flex>
    </Box>
  )
}
