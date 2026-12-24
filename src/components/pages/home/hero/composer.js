import { blink } from 'components/keyframes'
import { NavButtons } from 'components/patterns/BrowserToolbar/NavButtons'
import {
  ADDRESS_LINE_HEIGHT,
  NavSlot,
  ReloadButton,
  addressField,
  addressFocus
} from 'components/patterns/BrowserToolbar/chrome'
import { RotateCw } from 'lucide-react'
import { transition, theme, colors } from 'theme'
import React from 'react'
import styled from 'styled-components'

import { brandVars, composerHtml } from './composer-html'
import { GlyphBadge, VertGlyph, reduceMotion } from './primitives'
import { VerticalMenu } from './vertical-menu'

const PICKER_RADIUS = '8px'
const CHIP_HEIGHT = '28px'
const CHIP_ICON_SIZE = '18px'

const GLOBE_ICON = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="${colors.gray6}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg>`
)}")`

const Composer = styled.div`
  ${addressField}

  &:has([contenteditable='true']:focus) {
    ${addressFocus}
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
    lineHeight: ADDRESS_LINE_HEIGHT,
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

export const scrollCaretIntoView = el => {
  if (!el) return
  el.scrollLeft = el.scrollWidth
}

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

const CHIP_ACTION = '[data-url-action]'

export const hitsChipAction = event =>
  Boolean(event.target.closest(CHIP_ACTION))

export const onChipMouseDown = event => {
  if (hitsChipAction(event)) event.preventDefault()
}

export const onChipClick = (event, removeUrl) => {
  if (hitsChipAction(event)) removeUrl()
}

export const onComposerKeyDown = (event, handleRun) => {
  if (event.key === 'Enter') {
    event.preventDefault()
    event.target.blur()
    handleRun()
  }
}

export const showFakeCaret = ({ isFocused, text }) => !isFocused && !!text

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
        onMouseDown={onChipMouseDown}
        onClick={e => onChipClick(e, removeUrl)}
        onFocus={onEditorFocus}
        onBlur={() => setIsFocused(false)}
        onKeyDown={e => onComposerKeyDown(e, handleRun)}
        dangerouslySetInnerHTML={{
          __html: composerHtml(dSegments, {
            caret: showFakeCaret({ isFocused, text: dText })
          })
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
