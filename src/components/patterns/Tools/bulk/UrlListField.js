import { colors, theme, transition } from 'theme'
import React from 'react'
import styled from 'styled-components'

import Flex from 'components/elements/Flex'
import Text from 'components/elements/Text'

import {
  MOBILE_BP,
  OptionLabel,
  PanelSection
} from 'components/patterns/Tools/layout'

import { MAX_URLS } from './url-list'

const BulkTextarea = styled.textarea`
  width: 100%;
  min-height: 120px;
  max-height: 300px;
  resize: vertical;
  font-size: 16px;
  line-height: 1.6;
  ${theme({
    fontFamily: 'sans',
    p: '12px',
    borderRadius: 2,
    border: 1,
    borderColor: 'black10',
    color: 'black80'
  })}
  background: white;
  outline: none;
  transition: border-color ${transition.medium};

  &::placeholder {
    color: ${colors.black20};
  }

  &:focus {
    border-color: ${colors.link};
  }

  &[aria-invalid='true'] {
    border-color: #ef4444;
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }

  @media (max-width: ${MOBILE_BP - 1}px) {
    font-size: 16px;
  }
`

export const UrlListField = ({
  id,
  errorId,
  focusOnMount,
  urlsText,
  detectedUrls,
  urlError,
  isLoading,
  handleUrlsChange,
  handlePaste,
  handleSubmit
}) => (
  <PanelSection>
    <Flex
      css={theme({
        justifyContent: 'space-between',
        alignItems: 'baseline'
      })}
    >
      <OptionLabel as='span'>Website URLs</OptionLabel>
      {detectedUrls.length > 0 && (
        <Text
          css={theme({
            fontSize: '11px',
            color: detectedUrls.length > MAX_URLS ? 'fullscreen' : 'black30',
            fontFamily: 'sans',
            fontVariantNumeric: 'tabular-nums'
          })}
        >
          {detectedUrls.length}/{MAX_URLS}
        </Text>
      )}
    </Flex>
    <BulkTextarea
      id={id}
      ref={focusOnMount}
      placeholder={
        'https://unavatar.io\nhttps://metascraper.js.org\nhttps://browserless.js.org\n…'
      }
      value={urlsText}
      onChange={handleUrlsChange}
      onPaste={handlePaste}
      onKeyDown={e => {
        if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
          if (isLoading) {
            e.preventDefault()
            return
          }
          e.preventDefault()
          handleSubmit()
        }
      }}
      rows={5}
      spellCheck={false}
      aria-describedby={urlError ? errorId : undefined}
      aria-invalid={!!urlError}
    />
    <Text
      css={theme({
        fontSize: '11px',
        color: 'black30',
        fontFamily: 'sans',
        pt: '4px'
      })}
    >
      One URL per line or comma-separated ·&nbsp;⌘+Enter to generate
    </Text>
    {urlError && (
      <Text
        id={errorId}
        role='alert'
        css={theme({ color: 'fullscreen', fontSize: 0, pt: 1 })}
      >
        {urlError}
      </Text>
    )}
  </PanelSection>
)
