import React, { useMemo } from 'react'
import styled from 'styled-components'

import { parseFacebookWidget } from './facebook-frame'
import { FRAME_WIDTH_CSS } from './frame-width'
import { ProviderDocument } from './ProviderDocument'
import { parseProviderFrame } from './provider-frame'

const EmbedBox = styled('div')`
  position: relative;
  width: 100%;
  contain: layout paint;

  & iframe {
    display: block;
    max-width: 100%;
    margin-inline: auto;
  }

  ${FRAME_WIDTH_CSS}
`

const ProviderPlayer = ({ frame, wrapperStyle }) => {
  const player = (
    <iframe
      key={frame.src}
      {...frame}
      title={frame.title}
      referrerPolicy='strict-origin-when-cross-origin'
      loading='lazy'
    />
  )
  return wrapperStyle ? <div style={wrapperStyle}>{player}</div> : player
}

const hasScripts = scripts => Array.isArray(scripts) && scripts.length > 0

const playerOf = (markup, scripts) =>
  parseFacebookWidget(markup) ??
  (hasScripts(scripts) ? null : parseProviderFrame(markup))

export const ProviderEmbed = ({ html, scripts, ...props }) => {
  const markup = String(html ?? '')
  const player = useMemo(() => playerOf(markup, scripts), [markup, scripts])

  return (
    <EmbedBox {...props}>
      {player
        ? (
          <ProviderPlayer {...player} />
          )
        : (
          <ProviderDocument html={markup} scripts={scripts} />
          )}
    </EmbedBox>
  )
}
