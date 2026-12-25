import '@microlink/prompt/style.css'

import { PromptInput } from '@microlink/prompt/react'
import { NavButtons } from 'components/patterns/BrowserToolbar/NavButtons'
import {
  NavSlot,
  ReloadButton,
  addressField,
  addressFocus
} from 'components/patterns/BrowserToolbar/chrome'
import { domainIconUrl } from 'helpers/unavatar'
import { RotateCw } from 'lucide-react'
import { transition, timings, theme, colors } from 'theme'
import React from 'react'
import styled from 'styled-components'

import { GlyphBadge, VertGlyph } from './primitives'
import { VerticalMenu } from './vertical-menu'

const PICKER_RADIUS = '8px'

const Composer = styled.div`
  ${addressField}

  &:has([contenteditable='true']:focus) {
    ${addressFocus}
  }

  [data-prompt-action] {
    ${theme({ pt: ['3px', '3px', '2px', '2px'] })};
  }

  [data-prompt-url] {
    transition-timing-function: ${timings.short};
  }
`

const iconUrl = hostname => domainIconUrl(hostname)

const PROMPT_COLORS = {
  '--prompt-action-border': colors.indigo2,
  '--prompt-action-background': colors.indigo0,
  '--prompt-action-color': colors.indigo8,
  '--prompt-placeholder': colors.gray4,
  '--prompt-caret': colors.secondary
}

export const scrollCaretIntoView = el => {
  if (!el) return
  el.scrollLeft = el.scrollWidth
}

export const runIsBusy = status => status === 'loading'

const VertChip = styled.button`
  cursor: pointer;
  font: inherit;
  touch-action: manipulation;
  transition: background-color ${transition.short};
  ${theme({
    display: 'inline-flex',
    alignItems: 'center',
    gap: 1,
    flexShrink: 0,
    border: 0,
    color: 'inherit',
    bg: 'transparent',
    borderRadius: PICKER_RADIUS,
    py: '3px',
    pr: '6px',
    pl: '4px'
  })};

  @media (hover: hover) and (pointer: fine) {
    &:hover {
      ${theme({ bg: 'black05', color: 'inherit' })};
    }
  }

  &[aria-expanded='true'] {
    ${theme({ bg: 'black05', color: 'inherit' })};
  }
`

const PickerSlot = styled.div`
  ${theme({ position: 'relative', flex: 'none', display: 'flex' })};
`

const HeroNavSlot = styled(NavSlot)`
  ${theme({ display: ['none', 'flex', 'flex', 'flex'] })};
`

export const HeroComposer = ({
  editorRef,
  chipRef,
  menuRef,
  prompt,
  dText,
  D,
  menuState,
  menuVisible,
  req,
  canRun,
  onPromptChange,
  onEditorClick,
  onEditorFocus,
  setIsFocused,
  handleRun,
  stopTyping,
  toggleMenu,
  onMenuKeyDown,
  pickVertical,
  pickProvider,
  navIndex,
  navStack,
  handleBack,
  handleForward
}) => (
  <>
    <HeroNavSlot>
      <NavButtons
        navIndex={navIndex}
        navStack={navStack}
        handleBack={handleBack}
        handleForward={handleForward}
      />
    </HeroNavSlot>
    <Composer>
      <PickerSlot>
        <VertChip
          ref={chipRef}
          type='button'
          aria-haspopup='true'
          aria-expanded={menuVisible}
          aria-label={`Product: ${D.label}. Change product`}
          onClick={e => {
            e.stopPropagation()
            stopTyping()
            toggleMenu()
          }}
        >
          <GlyphBadge css={theme({ width: '24px', height: '24px' })}>
            <VertGlyph vertical={D.vertical} size={15} />
          </GlyphBadge>
          <svg
            width='14'
            height='14'
            viewBox='0 0 24 24'
            fill='none'
            stroke={colors.gray5}
            strokeWidth='2.2'
            strokeLinecap='round'
            strokeLinejoin='round'
            aria-hidden='true'
          >
            <g
              css={theme({
                transformBox: 'fill-box',
                transformOrigin: 'center',
                transition: `transform ${transition.short}`,
                transform: menuVisible ? 'rotate(180deg)' : 'none'
              })}
            >
              <path d='m6 9 6 6 6-6' />
            </g>
          </svg>
        </VertChip>
        {menuState && (
          <VerticalMenu
            menuRef={menuRef}
            menuState={menuState}
            onMenuKeyDown={onMenuKeyDown}
            pickVertical={pickVertical}
            pickProvider={pickProvider}
            D={D}
          />
        )}
      </PickerSlot>
      <PromptInput
        ref={editorRef}
        aria-label='Tell Microlink what to do'
        placeholder='Tell Microlink what to do…'
        style={PROMPT_COLORS}
        value={dText}
        prompt={prompt}
        iconUrl={iconUrl}
        onChange={onPromptChange}
        onClick={onEditorClick}
        onFocus={onEditorFocus}
        onBlur={() => setIsFocused(false)}
        onSubmit={() => {
          editorRef.current.blur()
          handleRun()
        }}
      />
      <ReloadButton
        type='button'
        aria-label='Run'
        title='Run'
        aria-busy={runIsBusy(req.status)}
        onClick={handleRun}
        disabled={!canRun}
      >
        <RotateCw size={16} strokeWidth={2.2} aria-hidden='true' />
      </ReloadButton>
    </Composer>
  </>
)
