import '@microlink/prompt/style.css'

import { parse } from '@microlink/prompt'
import { PromptInput } from '@microlink/prompt/react'
import { PROMPT_COLORS, runIsBusy } from 'components/pages/home/hero/composer'
import { domainIconUrl } from 'helpers/unavatar'
import { colors, theme, transition } from 'theme'
import { ArrowUp } from 'lucide-react'
import React from 'react'
import styled from 'styled-components'

import { useSentInput } from './use-sent-input'

const SEND_SIZE = ['44px', '44px', '36px', '36px']
const SEND_ICON_SIZE = 18
const FIELD_RADIUS = '24px'
const EMPTY_PROMPT = parse('')

const Field = styled.div`
  @media (prefers-reduced-motion: no-preference) {
    transition: border-color ${transition.short};
  }
  ${theme({
    display: 'flex',
    alignItems: 'center',
    columnGap: 2,
    width: '100%',
    minWidth: 0,
    pl: 3,
    pr: 1,
    py: 1,
    border: 1,
    borderColor: 'black10',
    borderRadius: FIELD_RADIUS,
    bg: 'white'
  })};

  &:has([contenteditable='true']:focus) {
    ${theme({ borderColor: 'link' })};
  }
`

const Send = styled.button`
  appearance: none;
  touch-action: manipulation;
  ${theme({
    width: SEND_SIZE,
    height: SEND_SIZE,
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    p: 0,
    border: 0,
    borderRadius: '50%',
    bg: 'link',
    color: 'white',
    cursor: 'pointer'
  })};

  &:disabled {
    ${theme({ bg: 'gray3', cursor: 'default' })};
  }

  &:focus-visible {
    outline: 2px solid ${colors.link};
    outline-offset: 2px;
  }
`

export const ChatComposer = ({
  editorRef,
  prompt,
  dText,
  req,
  canRun,
  autoTyping,
  onPromptChange,
  onEditorClick,
  onEditorFocus,
  setIsFocused,
  handleRun
}) => {
  const { sent, edit } = useSentInput({
    run: req.D,
    typed: dText,
    autoTyping
  })

  return (
    <Field>
      <PromptInput
        ref={editorRef}
        aria-label='Tell the agent what to do'
        placeholder='Ask for a screenshot, a PDF, a page as Markdown…'
        style={PROMPT_COLORS}
        value={sent ? '' : dText}
        prompt={sent ? EMPTY_PROMPT : prompt}
        iconUrl={domainIconUrl}
        onChange={text => {
          edit()
          onPromptChange(text)
        }}
        onClick={onEditorClick}
        onFocus={onEditorFocus}
        onBlur={() => setIsFocused(false)}
        onSubmit={() => {
          if (sent || !canRun) return
          editorRef.current?.blur()
          handleRun()
        }}
      />
      <Send
        type='button'
        aria-label='Send'
        title='Send'
        aria-busy={runIsBusy(req.status)}
        onClick={handleRun}
        disabled={sent || !canRun}
      >
        <ArrowUp size={SEND_ICON_SIZE} strokeWidth={2.5} aria-hidden='true' />
      </Send>
    </Field>
  )
}
