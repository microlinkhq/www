import { colors, theme } from 'theme'
import React, { useState, useEffect, useMemo, useRef } from 'react'
import styled from 'styled-components'
import Box from 'components/elements/Box'
import { serializeIframeScripts } from '../result-preview'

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

const PROVIDER_FRAME_WIDTH_FIXES = [
  { src: 'https://www.nytimes.com/svc/oembed/', maxWidth: '440px' }
]

const PROVIDER_FRAME_WIDTH_CSS = PROVIDER_FRAME_WIDTH_FIXES.map(
  ({ src, maxWidth }) =>
    `iframe[src^="${src}"]{max-width:min(100%,${maxWidth})!important}`
).join('')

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

  & iframe {
    display: block;
    max-width: 100%;
    border: 0;
  }

  ${PROVIDER_FRAME_WIDTH_CSS}
`

export const PreviewPane = ({
  html,
  hasIframe,
  hoverTarget,
  scripts,
  onEditField
}) => {
  const cardRef = useRef(null)
  const needsSandbox = hasIframe && Array.isArray(scripts) && scripts.length > 0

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
            needsSandbox
              ? (
                <IframePreviewFrame>
                  <SandboxedEmbed html={html} scripts={scripts} />
                </IframePreviewFrame>
                )
              : (
                <IframePreviewFrame dangerouslySetInnerHTML={{ __html: html }} />
                )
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

const IFRAME_SANDBOX_PERMISSIONS =
  'allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-forms allow-presentation'

const RESIZE_MESSAGE_TYPE = 'microlink-embed-resize'

const RESIZE_BRIDGE_SCRIPT = `(function(){var post=function(){try{var h=Math.max(document.documentElement.scrollHeight,document.body?document.body.scrollHeight:0);parent.postMessage({type:'${RESIZE_MESSAGE_TYPE}',height:h},'*')}catch(e){}};post();if(typeof ResizeObserver!=='undefined'){new ResizeObserver(post).observe(document.documentElement);if(document.body)new ResizeObserver(post).observe(document.body)}setTimeout(post,500);setTimeout(post,1500);setTimeout(post,3500)})();`

const buildSandboxedSrcdoc = (html, scripts) =>
  `<!doctype html><html><head><meta charset="utf-8"><base target="_blank"><style>html,body{margin:0;padding:0;background:transparent;font-family:system-ui,-apple-system,sans-serif}body{display:flex;align-items:flex-start;justify-content:center}iframe,blockquote,img{max-width:100%}${PROVIDER_FRAME_WIDTH_CSS}</style></head><body>${
    html || ''
  }${serializeIframeScripts(
    scripts
  )}<script>${RESIZE_BRIDGE_SCRIPT}</script></body></html>`

const SandboxedEmbedIframe = styled('iframe')`
  display: block;
  width: 100%;
  min-height: 240px;
  border: 0;
  background: transparent;
`

const SandboxedEmbed = ({ html, scripts }) => {
  const [height, setHeight] = useState(null)

  useEffect(() => {
    const onMessage = event => {
      const data = event?.data
      if (!data || data.type !== RESIZE_MESSAGE_TYPE) return
      const h = Number(data.height)
      if (Number.isFinite(h) && h > 0) setHeight(Math.ceil(h))
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [])

  const srcDoc = useMemo(
    () => buildSandboxedSrcdoc(html, scripts),
    [html, scripts]
  )

  return (
    <SandboxedEmbedIframe
      sandbox={IFRAME_SANDBOX_PERMISSIONS}
      referrerPolicy='no-referrer'
      loading='lazy'
      srcDoc={srcDoc}
      style={height ? { height } : undefined}
    />
  )
}
