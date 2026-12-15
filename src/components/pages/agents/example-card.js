import React, { useCallback, useRef } from 'react'

import Box from 'components/elements/Box'
import CodeCopy from 'components/elements/Codecopy'
import Flex from 'components/elements/Flex'
import InputIcon from 'components/elements/Input/InputIcon'
import Text from 'components/elements/Text'
import { AGENTS_PAGE_URL, MCP_SERVER_URL } from 'helpers/agent-setup'
import { borders, colors, fonts } from 'theme'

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
    `If Microlink is not connected yet, add the remote MCP server ${MCP_SERVER_URL} and sign in with a free Microlink account. No API key needed. Steps for each client: ${AGENTS_PAGE_URL}`
  ].join('\n')

const TILT_MAX = 10

export const ExampleCard = ({ example, delay }) => {
  const wrapRef = useRef(null)
  const cardRef = useRef(null)

  const handleMove = useCallback(e => {
    if (e.pointerType && e.pointerType !== 'mouse') return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const wrap = wrapRef.current
    const card = cardRef.current
    if (!wrap || !card) return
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
    if (!wrap || !card) return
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
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      style={{ animationDelay: `${delay}ms` }}
      css={{
        gridColumn: 'span 1',
        '@media screen and (min-width: 768px)': {
          gridColumn: example.span ? `span ${example.span}` : 'span 1'
        }
      }}
    >
      <Flex
        ref={cardRef}
        className='ex-card'
        style={{ '--card-accent': example.accent }}
        css={{
          flexDirection: 'column',
          height: '100%',
          borderRadius: '12px',
          padding: '22px 24px',
          backgroundColor: 'white',
          border: borders[1],
          borderColor: colors.black10
        }}
      >
        <Flex css={{ alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
          <Box
            className='ex-ball'
            css={{
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              backgroundColor: example.accent,
              flexShrink: 0
            }}
          />
          <Text
            className='ex-tool'
            css={{
              fontFamily: fonts.mono,
              fontSize: '13px',
              color: colors.black70
            }}
          >
            {example.tool}
          </Text>
          <Flex
            className='ex-actions'
            css={{ marginLeft: 'auto', alignItems: 'center', gap: '10px' }}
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
          css={{
            fontSize: '17px',
            fontWeight: 500,
            color: colors.black80,
            lineHeight: 1.5,
            marginBottom: '16px',
            flex: 1,
            letterSpacing: '-0.01em'
          }}
        >
          &ldquo;{example.prompt}&rdquo;
        </Text>
        <Text
          css={{
            fontSize: '13px',
            color: colors.black40,
            lineHeight: 1.45,
            borderTop: borders[1],
            borderTopColor: colors.black10,
            paddingTop: '12px'
          }}
        >
          {example.result}
        </Text>
        <span className='ex-glare' aria-hidden='true' />
      </Flex>
    </Box>
  )
}
