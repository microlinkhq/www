import { Check, Copy } from 'lucide-react'
import React, { useEffect, useRef, useState } from 'react'
import styled from 'styled-components'

import Text from 'components/elements/Text'
import { focusRing } from 'components/elements/field-chrome'
import { whenCopied } from 'helpers/copy-text'
import { REDUCED_MOTION_MEDIA } from 'helpers/reduced-motion'
import { visuallyHiddenCss } from 'helpers/visually-hidden'
import { colors, theme, transition } from 'theme'

const COPIED_FEEDBACK_MS = 1500
const ICON_SIZE = 18
const ICON_SWAP = '250ms ease-in-out'

const Field = styled.button`
  ${theme({
    display: 'flex',
    alignItems: 'center',
    gap: 3,
    width: '100%',
    minWidth: 0,
    pl: 3,
    pr: 3,
    py: 3,
    border: 1,
    borderRadius: 3,
    textAlign: 'left'
  })};
  ${({ $highlight }) =>
    theme({
      bg: $highlight ? 'pinky' : 'white',
      borderColor: $highlight ? 'link' : 'black20'
    })};
  cursor: pointer;
  touch-action: manipulation;
  transition: border-color ${transition.short}, box-shadow ${transition.short};

  &:hover {
    ${theme({ borderColor: 'link' })};
  }

  &:focus-visible {
    outline: none;
    box-shadow: ${focusRing(colors.link)};
  }
`

const IconSwap = styled(Text).attrs({ as: 'span' })`
  ${theme({ display: 'inline-grid', flex: 'none', color: 'link' })};

  > span {
    display: flex;
    grid-area: 1 / 1;
    transition: opacity ${ICON_SWAP}, filter ${ICON_SWAP},
      transform ${ICON_SWAP};
  }

  > [data-active='false'] {
    opacity: 0;
    filter: blur(2px);
    transform: scale(0.25);
  }

  ${REDUCED_MOTION_MEDIA} {
    > span {
      transition: none;
    }
  }
`

export const CopyStatusIcon = ({ copied }) => (
  <IconSwap aria-hidden='true'>
    <span data-active={!copied}>
      <Copy size={ICON_SIZE} />
    </span>
    <span data-active={copied}>
      <Check size={ICON_SIZE} />
    </span>
  </IconSwap>
)

export const useCopyField = ({ value, onCopy }) => {
  const [copied, setCopied] = useState(false)
  const timer = useRef(null)
  useEffect(() => () => clearTimeout(timer.current), [])
  const copy = () =>
    whenCopied(value, () => {
      setCopied(true)
      clearTimeout(timer.current)
      timer.current = setTimeout(() => setCopied(false), COPIED_FEEDBACK_MS)
      if (onCopy) onCopy()
    })
  return [copied, copy]
}

export const CopyFieldView = ({ label, value, highlight, copied, copy }) => (
  <>
    <Field
      type='button'
      aria-label={`Copy ${label}`}
      onClick={copy}
      $highlight={highlight}
    >
      <Text
        as='code'
        css={theme({
          flex: 1,
          minWidth: 0,
          fontFamily: 'mono',
          fontSize: [0, 0, 1, 1],
          color: 'black',
          overflowWrap: 'anywhere'
        })}
      >
        {value}
      </Text>
      <CopyStatusIcon copied={copied} />
    </Field>
    <span role='status' aria-live='polite' css={visuallyHiddenCss}>
      {copied ? `Copied ${label}` : ''}
    </span>
  </>
)

export const CopyField = ({ label, value, highlight, onCopy }) => {
  const [copied, copy] = useCopyField({ value, onCopy })
  return (
    <CopyFieldView
      label={label}
      value={value}
      highlight={highlight}
      copied={copied}
      copy={copy}
    />
  )
}
