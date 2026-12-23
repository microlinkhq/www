import React from 'react'
import styled from 'styled-components'
import { Check, Copy, ExternalLink } from 'lucide-react'
import { theme } from 'theme'
import { fadeInDown } from 'components/keyframes'
import { useCopiedFlag } from 'components/hook/use-copied-flag'
import { copyText } from 'helpers/copy-text'
import { trackEvent } from 'helpers/gtag'
import { ActionsSlot, HeaderAction } from './chrome'
import { keepAddressFocused } from './keep-input-focused'
import { tabCopy } from './tab-copy-text'
import { useSnippetLanguage } from './use-snippet-language'

const ACTION_ICON_SIZE = 16

const Action = styled(HeaderAction)`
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
  <ActionsSlot role='group' aria-label='Request actions'>
    {apiUrl && (
      <OpenAction
        type='button'
        title='Open API request in a new tab'
        aria-label='Open API request in a new tab'
        onMouseDown={keepAddressFocused}
        onClick={() => openRequest(apiUrl)}
      >
        <ExternalLink size={ACTION_ICON_SIZE} aria-hidden='true' />
      </OpenAction>
    )}
    <CopyAction
      key={activeTab}
      activeTab={activeTab}
      content={{ ...content, apiUrl }}
    />
  </ActionsSlot>
)
