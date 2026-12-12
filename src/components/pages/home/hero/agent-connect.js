import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import { TOOLBAR_PRIMARY_HEIGHTS } from 'components/elements/Toolbar'
import { SegmentedTabs } from 'components/elements/SegmentedControl/SegmentedControl'
import { MCP_INSTALL_COMMAND, SKILL_INSTALL_COMMAND } from 'helpers/agent-setup'
import { whenCopied } from 'helpers/copy-text'
import { trackEvent } from 'helpers/gtag'
import { INSTALL_COMMAND } from 'helpers/install-command'
import { visuallyHiddenCss } from 'helpers/visually-hidden'
import { focusRing } from 'components/elements/field-chrome'
import { colors, transition, theme } from 'theme'
import React, { useEffect, useRef, useState } from 'react'
import { Copy as CopyIcon, Check as CheckIcon } from 'lucide-react'
import styled from 'styled-components'

import { agentPrompt } from './constants'

const COPIED_FEEDBACK_MS = 1500
const ICON_SIZE = 14
const COPY_BUTTON_SIZE = '32px'
const CARD_MAX_WIDTH = '680px'

export const AGENT_METHODS = [
  {
    value: 'prompt',
    label: 'Prompt',
    hint: 'Paste it into any AI agent.',
    command: D => agentPrompt(D)
  },
  {
    value: 'mcp',
    label: 'MCP',
    hint: 'Every Microlink product as a tool your agent can call.',
    command: () => MCP_INSTALL_COMMAND
  },
  {
    value: 'cli',
    label: 'CLI',
    hint: 'Sets up the CLI and your API key in one step.',
    command: () => INSTALL_COMMAND
  },
  {
    value: 'skill',
    label: 'Skill',
    hint: 'Teaches your coding agent to write Microlink code.',
    command: () => SKILL_INSTALL_COMMAND
  }
]

const tabId = value => `hero-agent-tab-${value}`
const panelId = value => `hero-agent-panel-${value}`

const Card = styled(Box)`
  ${theme({
    width: '100%',
    maxWidth: CARD_MAX_WIDTH,
    mx: 'auto',
    mt: 4,
    p: 2,
    bg: 'white',
    border: 1,
    borderColor: 'gray2',
    borderRadius: 3,
    textAlign: 'left'
  })};
  scroll-margin-top: ${TOOLBAR_PRIMARY_HEIGHTS[1]};
`

const Header = styled(Flex)`
  ${theme({
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 2,
    pl: 2
  })};
`

const Title = styled.span`
  ${theme({
    fontFamily: 'sans',
    fontSize: 1,
    fontWeight: 'bold',
    color: 'black'
  })};
`

const CommandRow = styled(Flex)`
  ${theme({
    alignItems: 'center',
    gap: 2,
    mt: 2,
    py: 2,
    pl: 3,
    pr: 2,
    bg: 'gray0',
    borderRadius: 2,
    fontFamily: 'mono',
    fontSize: 0,
    color: 'black80'
  })};
`

const CommandText = styled.code`
  ${theme({
    flex: 1,
    minWidth: 0,
    overflow: 'hidden',
    whiteSpace: 'nowrap',
    fontFamily: 'mono'
  })};
  text-overflow: ellipsis;
`

const Prompt = styled.span`
  ${theme({ color: 'black40' })};
  user-select: none;
`

const CopyButton = styled.button`
  cursor: pointer;
  touch-action: manipulation;
  transition: color ${transition.short}, border-color ${transition.short};
  ${theme({
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    flex: 'none',
    width: COPY_BUTTON_SIZE,
    height: COPY_BUTTON_SIZE,
    p: 0,
    bg: 'white',
    color: 'black60',
    border: 1,
    borderColor: 'gray2',
    borderRadius: 2
  })};

  @media (hover: hover) and (pointer: fine) {
    &:hover {
      ${theme({ color: 'black', borderColor: 'black20' })};
    }
  }

  &[data-copied='true'],
  &[data-copied='true']:hover {
    ${theme({ color: 'green8', borderColor: 'green8' })};
  }
  &:focus-visible {
    outline: none;
    box-shadow: ${focusRing(colors.link)};
  }
`

const Hint = styled.p`
  ${theme({
    m: 0,
    mt: 2,
    pl: 2,
    fontFamily: 'sans',
    fontSize: 0,
    color: 'black60'
  })};
`

export const firstLine = text => text.split('\n')[0]

const useCopy = () => {
  const [copied, setCopied] = useState(null)
  const timer = useRef(null)

  useEffect(() => () => clearTimeout(timer.current), [])

  const copy = (key, text, onCopied) => {
    whenCopied(text, () => {
      onCopied()
      setCopied(key)
      clearTimeout(timer.current)
      timer.current = setTimeout(() => setCopied(null), COPIED_FEEDBACK_MS)
    })
  }

  return [copied, copy]
}

export const trackCopy = (method, D) =>
  method === 'prompt'
    ? trackEvent('hero copy prompt', { product: D.vertical })
    : trackEvent('hero copy agent setup', { method, product: D.vertical })

export const copyMatches = (copied, method) => copied === method

export const copyName = (method, label, product) =>
  `Copy ${label} ${method === 'prompt' ? `for the ${product} API` : 'command'}`

export const copyLive = (isCopied, label) => (isCopied ? `${label} copied` : '')

export const AgentConnect = ({ D, initialMethod = AGENT_METHODS[0].value }) => {
  const [method, setMethod] = useState(initialMethod)
  const [copied, copy] = useCopy()
  const active = AGENT_METHODS.find(option => option.value === method)
  const command = active.command(D)
  const isCopied = copyMatches(copied, method)

  return (
    <Card as='section' id='connect-agent' aria-labelledby='hero-agent-title'>
      <Header>
        <Title id='hero-agent-title'>Connect your agent</Title>
        <SegmentedTabs
          options={AGENT_METHODS}
          value={method}
          onChange={setMethod}
          label='Ways to connect your agent'
          tabId={tabId}
          panelId={panelId}
        />
      </Header>
      <div role='tabpanel' id={panelId(method)} aria-labelledby={tabId(method)}>
        <CommandRow>
          {method !== 'prompt' && <Prompt aria-hidden='true'>$</Prompt>}
          <CommandText title={command}>{firstLine(command)}</CommandText>
          <CopyButton
            type='button'
            data-copied={isCopied}
            onClick={() => copy(method, command, () => trackCopy(method, D))}
            aria-label={copyName(method, active.label, D.label)}
          >
            {isCopied
              ? (
                <CheckIcon size={ICON_SIZE} />
                )
              : (
                <CopyIcon size={ICON_SIZE} />
                )}
          </CopyButton>
        </CommandRow>
        <Hint>{active.hint}</Hint>
      </div>
      <span aria-live='polite' css={visuallyHiddenCss}>
        {copyLive(isCopied, active.label)}
      </span>
    </Card>
  )
}
