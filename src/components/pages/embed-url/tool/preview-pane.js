import { colors, theme } from 'theme'
import React, { useEffect, useRef } from 'react'
import styled from 'styled-components'
import Box from 'components/elements/Box'
import { ProviderEmbed } from 'components/patterns/ProviderEmbed'

import { ResultPane } from './result-shell'

const EDITABLE_FIELD_BY_ELEMENT = {
  headline: 'title',
  description: 'description',
  siteName: 'publisher',
  authorTopic: 'author'
}

const EDITABLE_KINDS = Object.keys(EDITABLE_FIELD_BY_ELEMENT)

const HOVER_HIGHLIGHT_KINDS = [
  'frame',
  'headline',
  'description',
  'meta',
  'siteIcon',
  'siteName',
  'authorTopic',
  'date',
  'hostname'
]

const HOVER_FADE_KINDS = HOVER_HIGHLIGHT_KINDS.filter(k => k !== 'frame')

const EmbedPreviewFrame = styled(Box)`
  ${theme({ p: 3, pt: '24px' })}
  flex: 1;
  min-width: 0;
  min-height: 0;
  display: flex;
  align-items: flex-start;
  justify-content: center;
  overflow: auto;
  background: #fff;

  & [data-element] {
    transition: opacity 200ms ease;
    outline-color: ${colors.link};
  }

  ${HOVER_HIGHLIGHT_KINDS.map(
    kind => `
    &[data-hover-target='${kind}'] [data-element='${kind}'] {
      outline: 2px dashed ${colors.link};
      outline-offset: 4px;
      border-radius: 4px;
    }
  `
  ).join('\n')}

  ${HOVER_FADE_KINDS.map(
    kind => `
    &[data-hover-target='${kind}'] [data-element]:not([data-element='${kind}']):not(:has([data-element])) {
      opacity: 0.7;
    }
  `
  ).join('\n')}

  ${EDITABLE_KINDS.map(kind => {
    const above = kind === 'description'
    return `
    & [data-element='${kind}']:hover:not([contenteditable='true']) {
      outline: 2px dashed ${colors.link};
      outline-offset: 4px;
      border-radius: 4px;
      cursor: text;
      position: relative;
    }
    & [data-element='${kind}']:hover:not([contenteditable='true'])::after {
      content: 'Click to edit';
      position: absolute;
      ${above ? 'bottom: calc(100% + 6px);' : 'top: calc(100% + 6px);'}
      left: 0;
      background: ${colors.black};
      color: #fff;
      font-size: 11px;
      font-weight: 500;
      letter-spacing: 0.2px;
      line-height: 1.4;
      font-family: 'Inter', system-ui, sans-serif;
      text-transform: none;
      padding: 3px 7px;
      border-radius: 4px;
      white-space: nowrap;
      pointer-events: none;
      z-index: 10;
      opacity: 0;
      animation: editTipFadeIn 180ms ease-out 80ms forwards;
    }
  `
  }).join('\n')}

  & [data-element][contenteditable='true'] {
    outline: 2px solid ${colors.link};
    outline-offset: 4px;
    border-radius: 4px;
    cursor: text;
    -webkit-line-clamp: unset;
    display: block;
    max-height: none;
    overflow: visible;
    white-space: pre-wrap;
  }

  @keyframes editTipFadeIn {
    from {
      opacity: 0;
      transform: translateY(-2px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    & [data-element]:hover::after {
      animation: none;
      opacity: 1;
    }
  }
`

const IframePreviewFrame = styled(EmbedPreviewFrame)`
  overflow: visible;
  align-items: stretch;
  height: auto;
  min-height: 0;
`

export const PreviewPane = ({
  html,
  hasIframe,
  hoverTarget,
  scripts,
  onEditField,
  onFrameHeight
}) => {
  const cardRef = useRef(null)

  useEffect(() => {
    if (hasIframe) return
    const root = cardRef.current
    if (!root || !onEditField) return

    const onClick = e => {
      const el = e.target.closest('[data-element]')
      if (!el || !root.contains(el)) return
      const kind = el.getAttribute('data-element')
      const field = EDITABLE_FIELD_BY_ELEMENT[kind]
      if (!field) return

      e.preventDefault()
      e.stopPropagation()

      if (el.getAttribute('contenteditable') === 'true') return

      el.setAttribute('contenteditable', 'true')
      el.focus()
      try {
        const range = document.createRange()
        range.selectNodeContents(el)
        range.collapse(false)
        const sel = window.getSelection()
        sel.removeAllRanges()
        sel.addRange(range)
      } catch (_) {
        // Selection API may not be available in some browsers — caret stays at start
      }

      const commit = () => {
        el.removeEventListener('blur', commit)
        el.removeEventListener('keydown', onKey)
        el.removeAttribute('contenteditable')
        const value = (el.textContent || '').replace(/\s+/g, ' ').trim()
        onEditField(field, value)
      }

      const onKey = ev => {
        if (ev.key === 'Enter' && !ev.shiftKey) {
          ev.preventDefault()
          el.blur()
        } else if (ev.key === 'Escape') {
          ev.preventDefault()
          el.blur()
        }
      }

      el.addEventListener('blur', commit)
      el.addEventListener('keydown', onKey)
    }

    root.addEventListener('click', onClick)
    return () => root.removeEventListener('click', onClick)
  }, [hasIframe, html, onEditField])

  return (
    <ResultPane $autoHeight={hasIframe}>
      {hasIframe
        ? (
          <IframePreviewFrame>
            <ProviderEmbed
              html={html}
              scripts={scripts}
              onHeight={onFrameHeight}
            />
          </IframePreviewFrame>
          )
        : (
          <EmbedPreviewFrame
            ref={cardRef}
            data-hover-target={hoverTarget || undefined}
            dangerouslySetInnerHTML={{ __html: html }}
          />
          )}
    </ResultPane>
  )
}
