import React, { createContext, useContext } from 'react'
import { theme } from 'theme'
import Box from 'components/elements/Box'

const CopyContext = createContext(() => {})

export const CopyProvider = CopyContext.Provider

export const copiedToast = toClipboard => (value, label) =>
  toClipboard({ copy: value, text: `Copied ${label}` })

export const CopyButton = ({ value, label = value, ...props }) => {
  const copy = useContext(CopyContext)
  return (
    <Box
      as='button'
      type='button'
      title={`Copy ${label}`}
      aria-label={`Copy ${label}`}
      onClick={() => copy(value, label)}
      css={theme({
        ':where(&)': {
          m: 0,
          p: 0,
          border: 0,
          bg: 'transparent',
          color: 'inherit',
          font: 'inherit',
          textAlign: 'inherit',
          cursor: 'copy'
        },
        lineHeight: 'inherit',
        '&:focus-visible': {
          outline: '2px solid',
          outlineColor: 'link',
          outlineOffset: '2px'
        }
      })}
      {...props}
    />
  )
}
