import React from 'react'
import styled from 'styled-components'
import { Check, Copy, ExternalLink } from 'lucide-react'
import { borders, colors, radii, theme, touchTargets, transition } from 'theme'
import Flex from 'components/elements/Flex'
import { fadeInDown } from 'components/keyframes'
import { copyText } from 'helpers/copy-text'
import { trackEvent } from 'helpers/gtag'
import { keepAddressFocused } from './keep-input-focused'
import { tabCopy } from './tab-copy-text'
import { useCopiedFlag } from './use-copied-flag'
import { useSnippetLanguage } from './use-snippet-language'

const ACTION_ICON_SIZE = 16
const ACTION_WIDTH = '28px'

const Actions = styled(Flex)`
  ${theme({
    alignItems: 'stretch',
    flexShrink: 0,
    gap: 1,
    px: 2
  })};
`

const Action = styled('button')`
  ${theme({
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: [
      touchTargets.minHeight,
      ACTION_WIDTH,
      ACTION_WIDTH,
      ACTION_WIDTH
    ],
    p: 0,
    border: 0,
    bg: 'transparent',
    color: 'black50'
  })};
  cursor: pointer;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
  transition: color ${transition.short};

  &:hover {
    ${theme({ color: 'black' })};
  }

  &:focus-visible {
    outline: ${borders[2]} ${colors.black40};
    outline-offset: -${radii[2]};
    border-radius: ${radii[2]};
  }

  &[data-copied='true'] {
    ${theme({ color: 'green8' })};
  }

  &[data-copied='true'] svg {
    animation: ${fadeInDown} 0.2s ease both;
  }
`

const CopyAction = ({ activeTab, content }) => {
  const [isCopied, markCopied] = useCopiedFlag()
  const { code } = useSnippetLanguage(content.snippets)
  const { label, text } = tabCopy(activeTab, { ...content, code })
  if (!text) return null

  const handleCopy = async () => {
    trackEvent('browser tab copy', { tab: activeTab })
    if (await copyText(text)) markCopied()
  }

  const Icon = isCopied ? Check : Copy

  return (
    <Action
      type='button'
      data-copied={isCopied}
      title={label}
      aria-label={isCopied ? 'Copied!' : label}
      onMouseDown={keepAddressFocused}
      onClick={handleCopy}
    >
      <Icon size={ACTION_ICON_SIZE} aria-hidden='true' />
    </Action>
  )
}

const OpenAction = styled(Action)`
  ${theme({ display: ['none', 'inline-flex', 'inline-flex', 'inline-flex'] })};
`

const openRequest = apiUrl => {
  trackEvent('browser tab open request')
  window.open(apiUrl, '_blank', 'noopener,noreferrer')
}

export const TabActions = ({ activeTab, apiUrl, content }) => (
  <Actions role='group' aria-label='Request actions'>
    <OpenAction
      type='button'
      title='Open API request in a new tab'
      aria-label='Open API request in a new tab'
      onMouseDown={keepAddressFocused}
      onClick={() => openRequest(apiUrl)}
    >
      <ExternalLink size={ACTION_ICON_SIZE} aria-hidden='true' />
    </OpenAction>
    <CopyAction
      key={activeTab}
      activeTab={activeTab}
      content={{ ...content, apiUrl }}
    />
  </Actions>
)
