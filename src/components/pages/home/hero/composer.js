import { blink } from 'components/keyframes'
import { NavButtons } from 'components/patterns/BrowserToolbar/NavButtons'
import { RotateCw } from 'lucide-react'
import { transition, theme, colors } from 'theme'
import { rgba } from 'polished'
import React from 'react'
import styled, { css, keyframes } from 'styled-components'

import { brandVars, composerHtml } from './composer-html'
import { GlyphBadge, VertGlyph, reduceMotion } from './primitives'
import { VerticalMenu } from './vertical-menu'

const CONTROL_RADIUS = '10px'
const PICKER_RADIUS = '8px'
const RELOAD_SIZE = '32px'
const EDITOR_LINE_HEIGHT = '30px'
const CHIP_HEIGHT = '28px'
const CHIP_ICON_SIZE = '18px'

const GLOBE_ICON = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="${colors.gray6}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg>`
)}")`

const spin = keyframes`
  to { transform: rotate(360deg) }
`

const composerFocus = css`
  ${theme({
    bg: 'white',
    borderColor: rgba(colors.grape7, 0.45),
    boxShadow: `0 0 6px 3px ${rgba(colors.grape7, 0.14)}`
  })};
`

const Composer = styled.div`
  transition: background-color ${transition.short},
    border-color ${transition.short}, box-shadow ${transition.short};
  ${theme({
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    gap: 1,
    width: '100%',
    minWidth: 0,
    bg: 'gray1',
    border: 1,
    borderColor: 'transparent',
    borderRadius: CONTROL_RADIUS,
    px: 1,
    py: '2px',
    boxShadow: `0 0 6px 0 ${rgba(colors.grape7, 0)}`,
    textAlign: 'left'
  })};

  &:has([contenteditable='true']:focus) {
    ${composerFocus}
  }

  ${reduceMotion} {
    transition: none;
  }
`

const ComposerEditor = styled.div`
  &,
  &:focus-visible {
    outline: none;
  }

  cursor: text;
  scrollbar-width: none;
  ${theme({
    flex: 1,
    minWidth: 0,
    fontFamily: 'sans',
    fontSize: '16px',
    lineHeight: EDITOR_LINE_HEIGHT,
    color: 'black',
    py: 0,
    px: 1,
    whiteSpace: 'pre',
    overflowX: 'auto',
    overflowY: 'hidden'
  })};

  &::-webkit-scrollbar {
    display: none;
  }

  &:empty::before {
    content: attr(data-placeholder);
    ${theme({ color: 'gray4' })};
  }

  [data-action-tag],
  [data-url-tag] {
    ${theme({ border: 1, borderRadius: '8px' })};
  }

  [data-action-tag] {
    ${theme({
      display: 'inline',
      pt: ['3px', '3px', '2px', '2px'],
      pb: '3px',
      px: '6px',
      borderColor: 'indigo2',
      backgroundColor: 'indigo0',
      color: 'indigo8'
    })};
  }

  [data-url-tag] {
    transition: color ${transition.short}, background-color ${transition.short},
      border-color ${transition.short};
    ${theme({
      display: 'inline-flex',
      alignItems: 'center',
      gap: '6px',
      boxSizing: 'border-box',
      height: CHIP_HEIGHT,
      verticalAlign: 'top',
      mt: '1px',
      pl: '5px',
      pr: '8px',
      borderColor: `var(--brand-border, ${colors.gray3})`,
      backgroundColor: `var(--brand-background, ${colors.gray1})`,
      color: `var(--brand-color, ${colors.gray8})`
    })};
  }

  [data-url-tag]::before {
    content: '';
    background: white var(--brand-icon, ${GLOBE_ICON}) center / contain
      no-repeat;
    ${theme({
      flex: 'none',
      width: CHIP_ICON_SIZE,
      height: CHIP_ICON_SIZE,
      borderRadius: '4px'
    })};
  }

  [data-url-action] {
    cursor: pointer;
    ${theme({
      display: 'none',
      alignItems: 'center',
      justifyContent: 'center',
      flex: 'none',
      width: '16px',
      height: '16px',
      color: 'inherit'
    })};
  }

  [data-url-tag]:hover [data-url-action] {
    display: inline-flex;
  }

  [data-caret] {
    animation: ${blink} 1s cubic-bezier(1, 0, 0, 1) infinite;
    ${theme({
      display: 'inline-block',
      width: '2px',
      height: '1.05em',
      ml: '1px',
      verticalAlign: 'text-bottom',
      borderRadius: '1px',
      bg: 'secondary'
    })};
  }

  ${reduceMotion} {
    [data-url-tag] {
      transition: none;
    }

    [data-caret] {
      animation: none;
      opacity: 1;
    }
  }
`

export const readComposerText = el =>
  (el.textContent || '').replace(/\u00a0/g, ' ').replace(/[\r\n]+/g, ' ')

const onEditorPaste = e => {
  e.preventDefault()
  const text = (e.clipboardData?.getData('text/plain') || '').replace(
    /[\r\n]+/g,
    ' '
  )
  document.execCommand('insertText', false, text)
}

export const getCaretOffset = el => {
  const sel = window.getSelection()
  if (!sel || sel.rangeCount === 0) return null
  const range = sel.getRangeAt(0)
  if (!el.contains(range.endContainer)) return null
  const pre = range.cloneRange()
  pre.selectNodeContents(el)
  pre.setEnd(range.endContainer, range.endOffset)
  return pre.toString().length
}

export const setCaretOffset = (el, offset) => {
  const sel = window.getSelection()
  if (!sel) return
  const range = document.createRange()
  const walker = document.createTreeWalker(el, window.NodeFilter.SHOW_TEXT)
  let remaining = offset
  let placed = false
  let node
  while ((node = walker.nextNode())) {
    const len = node.textContent.length
    if (remaining <= len) {
      const atomic =
        node.parentElement && node.parentElement.closest('[data-url-tag]')
      if (atomic) {
        if (remaining === 0) range.setStartBefore(atomic)
        else range.setStartAfter(atomic)
      } else {
        range.setStart(node, remaining)
      }
      placed = true
      break
    }
    remaining -= len
  }
  if (!placed) range.selectNodeContents(el)
  range.collapse(placed)
  sel.removeAllRanges()
  sel.addRange(range)
}

const VertChip = styled.button`
  cursor: pointer;
  font: inherit;
  color: inherit;
  touch-action: manipulation;
  transition: background-color ${transition.short};
  ${theme({
    display: 'inline-flex',
    alignItems: 'center',
    gap: 1,
    flexShrink: 0,
    border: 0,
    bg: 'transparent',
    borderRadius: PICKER_RADIUS,
    py: '3px',
    pr: '6px',
    pl: '4px'
  })};

  @media (hover: hover) and (pointer: fine) {
    &:hover {
      ${theme({ bg: 'black05' })};
    }
  }

  &[aria-expanded='true'] {
    ${theme({ bg: 'black05' })};
  }
`

const PickerSlot = styled.div`
  ${theme({ flex: 'none', display: 'flex' })};
`

const NavSlot = styled.div`
  ${theme({ display: ['none', 'flex', 'flex', 'flex'], justifySelf: 'start' })};
`

const ReloadButton = styled.button`
  cursor: pointer;
  touch-action: manipulation;
  transition: color ${transition.short}, background-color ${transition.short};
  ${theme({
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    width: ['44px', RELOAD_SIZE, RELOAD_SIZE, RELOAD_SIZE],
    height: RELOAD_SIZE,
    p: 0,
    border: 0,
    borderRadius: PICKER_RADIUS,
    bg: 'transparent',
    color: 'black60'
  })};

  @media (hover: hover) and (pointer: fine) {
    &:not(:disabled):hover {
      ${theme({ bg: 'black05', color: 'black' })};
    }
  }

  &:disabled {
    cursor: default;
    ${theme({ color: 'black20' })};
  }

  &[aria-busy='true'] {
    ${theme({ color: 'secondary' })};
  }

  &[aria-busy='true'] svg {
    animation: ${spin} 900ms linear infinite;
  }

  ${reduceMotion} {
    &[aria-busy='true'] svg {
      animation: none;
    }
  }
`

export const HeroComposer = ({
  editorRef,
  chipRef,
  menuRef,
  dSegments,
  brand,
  isFocused,
  dText,
  D,
  menuState,
  menuVisible,
  req,
  canRun,
  onEditorInput,
  onEditorFocus,
  setIsFocused,
  removeUrl,
  handleRun,
  stopTyping,
  toggleMenu,
  onMenuKeyDown,
  pickVertical,
  navIndex,
  navStack,
  handleBack,
  handleForward
}) => (
  <>
    <NavSlot>
      <NavButtons
        navIndex={navIndex}
        navStack={navStack}
        handleBack={handleBack}
        handleForward={handleForward}
      />
    </NavSlot>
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
            D={D}
          />
        )}
      </PickerSlot>
      <ComposerEditor
        ref={editorRef}
        contentEditable
        suppressContentEditableWarning
        role='textbox'
        aria-multiline='false'
        aria-label='Tell Microlink what to do'
        data-placeholder='Tell Microlink what to do…'
        spellCheck={false}
        style={brandVars(brand)}
        onInput={onEditorInput}
        onPaste={onEditorPaste}
        onMouseDown={e => {
          if (e.target.closest('[data-url-action]')) e.preventDefault()
        }}
        onClick={e => {
          if (e.target.closest('[data-url-action]')) removeUrl()
        }}
        onFocus={onEditorFocus}
        onBlur={() => setIsFocused(false)}
        onKeyDown={e => {
          if (e.key === 'Enter') {
            e.preventDefault()
            e.target.blur()
            handleRun()
          }
        }}
        dangerouslySetInnerHTML={{
          __html: composerHtml(dSegments, {
            caret: !isFocused && !!dText
          })
        }}
      />
      <ReloadButton
        type='button'
        aria-label='Run'
        title='Run'
        aria-busy={req.status === 'loading'}
        onClick={handleRun}
        disabled={!canRun}
      >
        <RotateCw size={16} strokeWidth={2.2} aria-hidden='true' />
      </ReloadButton>
    </Composer>
  </>
)
