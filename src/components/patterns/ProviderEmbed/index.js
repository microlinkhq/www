import React, { useMemo } from 'react'
import styled from 'styled-components'

import { FRAME_WIDTH_CSS } from './frame-width'
import { ProviderDocument } from './ProviderDocument'
import { playerOf } from './provider-player'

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
    <iframe key={frame.src} {...frame} title={frame.title} loading='lazy' />
  )
  return wrapperStyle ? <div style={wrapperStyle}>{player}</div> : player
}

export const ProviderEmbed = ({ html, scripts, onHeight, ...props }) => {
  const markup = String(html ?? '')
  const player = useMemo(() => playerOf(markup, scripts), [markup, scripts])

  return (
    <EmbedBox {...props}>
      {player
        ? (
          <ProviderPlayer {...player} />
          )
        : (
          <ProviderDocument html={markup} scripts={scripts} onHeight={onHeight} />
          )}
    </EmbedBox>
  )
}
