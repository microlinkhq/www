import React from 'react'

const TOKEN = /(`[^`]+`|\*\*[^*]+\*\*)/

const renderToken = (token, index) => {
  if (token.startsWith('`')) { return <code key={index}>{token.slice(1, -1)}</code> }
  if (token.startsWith('**')) {
    return <strong key={index}>{token.slice(2, -2)}</strong>
  }
  return token
}

export const RichText = ({ children }) =>
  children.split(TOKEN).filter(Boolean).map(renderToken)

export const plainText = text => text.replace(/\*\*|`/g, '')
