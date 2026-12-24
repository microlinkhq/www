import { trackEvent } from 'helpers/gtag'
import { colors, theme } from 'theme'
import React, { useCallback } from 'react'
import { Clipboard, Check } from 'lucide-react'
import styled from 'styled-components'
import Flex from 'components/elements/Flex'
import Text from 'components/elements/Text'
import Tooltip from 'components/patterns/Tooltip/Tooltip'
import { useClipboard } from 'components/hook/use-clipboard'
import { useCopiedFlag } from 'components/hook/use-copied-flag'
import { ToolSheet } from 'components/patterns/Tools/ToolSurface'

import { HighlightedHtml } from './highlighted-html'
import { PaneHeader, SmallActionButton } from './result-shell'

const CopiedFlash = styled.span.withConfig({
  shouldForwardProp: prop => prop !== '$visible'
})`
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  font-size: 12px;
  color: ${colors.green5};
  opacity: ${({ $visible }) => ($visible ? 1 : 0)};
  transition: opacity 300ms ease-out;
  pointer-events: none;
`

const InlineCodePre = styled.pre`
  ${theme({ m: 0, px: 3, py: 2 })}
  font-family: 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, monospace;
  font-size: 13px;
  line-height: 1.55;
  color: rgba(0, 0, 0, 0.8);
  white-space: nowrap;
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
  scrollbar-width: thin;
  scrollbar-color: ${colors.black10} transparent;

  &::-webkit-scrollbar {
    height: 6px;
  }
  &::-webkit-scrollbar-thumb {
    background: ${colors.black10};
    border-radius: 3px;
  }
`

export const HtmlPane = ({ html, provider }) => {
  const [ClipboardComponent, toClipboard] = useClipboard()
  const [copied, markCopied] = useCopiedFlag()

  const handleCopy = useCallback(async () => {
    trackEvent('embed copy', { provider })
    const isWritten = await toClipboard({
      copy: html,
      text: Tooltip.TEXT.COPIED('HTML')
    })
    if (isWritten) markCopied()
  }, [html, toClipboard, provider, markCopied])

  return (
    <ToolSheet css={{ width: '100%' }}>
      <PaneHeader>
        <Flex css={{ flexDirection: 'column', gap: 2, minWidth: 0 }}>
          <Text
            as='h3'
            css={theme({
              fontFamily: 'sans',
              fontSize: 1,
              fontWeight: 'bold',
              color: 'black80',
              m: 0
            })}
          >
            Embed code (HTML)
          </Text>
          <Text
            css={theme({
              fontFamily: 'sans',
              fontSize: 0,
              color: 'black50',
              m: 0
            })}
          >
            Paste this HTML wherever you want the preview to appear.
          </Text>
        </Flex>
        <Flex css={{ alignItems: 'center', gap: 8 }}>
          <CopiedFlash $visible={copied} aria-hidden='true'>
            Copied!
          </CopiedFlash>
          <SmallActionButton
            onClick={handleCopy}
            aria-label={
              copied ? 'Copied to clipboard' : 'Copy embed code to clipboard'
            }
            aria-live='polite'
          >
            {copied
              ? (
                <Check size={14} color={colors.green5} />
                )
              : (
                <Clipboard size={14} />
                )}
            <span>{copied ? 'Copied!' : 'Copy code'}</span>
          </SmallActionButton>
        </Flex>
      </PaneHeader>
      <InlineCodePre>
        <code>
          <HighlightedHtml html={html} />
        </code>
      </InlineCodePre>
      <ClipboardComponent />
    </ToolSheet>
  )
}
