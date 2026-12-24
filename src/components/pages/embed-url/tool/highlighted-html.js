import React from 'react'

const HL_COLORS = {
  punct: '#6a737d',
  tag: '#22863a',
  attr: '#6f42c1',
  string: '#032f62'
}

const renderHighlightedTag = (tagStr, baseKey) => {
  const m = tagStr.match(/^(<\/?)([\w-]+)([\s\S]*?)(\/?>)$/)
  if (!m) return <span key={baseKey}>{tagStr}</span>
  const [, openPunct, tagName, attrsStr, closePunct] = m

  const attrParts = []
  const attrRe = /(\s+)([\w-]+)(?:(=)("[^"]*"))?/g
  let am
  let alast = 0
  let k = 0
  while ((am = attrRe.exec(attrsStr))) {
    if (am.index > alast) {
      attrParts.push(
        <span key={`${baseKey}r${k++}`}>{attrsStr.slice(alast, am.index)}</span>
      )
    }
    attrParts.push(<span key={`${baseKey}w${k++}`}>{am[1]}</span>)
    attrParts.push(
      <span key={`${baseKey}a${k++}`} style={{ color: HL_COLORS.attr }}>
        {am[2]}
      </span>
    )
    if (am[3]) {
      attrParts.push(
        <span key={`${baseKey}e${k++}`} style={{ color: HL_COLORS.punct }}>
          {am[3]}
        </span>
      )
      attrParts.push(
        <span key={`${baseKey}s${k++}`} style={{ color: HL_COLORS.string }}>
          {am[4]}
        </span>
      )
    }
    alast = am.index + am[0].length
  }
  if (alast < attrsStr.length) {
    attrParts.push(
      <span key={`${baseKey}r${k++}`}>{attrsStr.slice(alast)}</span>
    )
  }

  return (
    <span key={baseKey}>
      <span style={{ color: HL_COLORS.punct }}>{openPunct}</span>
      <span style={{ color: HL_COLORS.tag }}>{tagName}</span>
      {attrParts}
      <span style={{ color: HL_COLORS.punct }}>{closePunct}</span>
    </span>
  )
}

export const HighlightedHtml = ({ html }) => {
  const tokens = []
  const re = /<\/?\w[^>]*>/g
  let m
  let last = 0
  let i = 0
  while ((m = re.exec(html)) !== null) {
    if (m.index > last) {
      tokens.push(<span key={`t${i++}`}>{html.slice(last, m.index)}</span>)
    }
    tokens.push(renderHighlightedTag(m[0], `g${i++}`))
    last = m.index + m[0].length
  }
  if (last < html.length) {
    tokens.push(<span key={`t${i++}`}>{html.slice(last)}</span>)
  }
  return <>{tokens}</>
}
