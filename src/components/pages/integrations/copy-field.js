import { Check, Copy } from 'lucide-react'
import React, { useEffect, useRef, useState } from 'react'
import styled from 'styled-components'

import Text from 'components/elements/Text'
import { focusRing } from 'components/elements/field-chrome'
import { whenCopied } from 'helpers/copy-text'
import { visuallyHiddenCss } from 'helpers/visually-hidden'
import { colors, theme, transition } from 'theme'

const COPIED_FEEDBACK_MS = 1500
const ICON_SIZE = 18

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
    bg: 'white',
    border: 1,
    borderColor: 'black20',
    borderRadius: 3,
    textAlign: 'left'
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

const Action = styled(Text).attrs({ as: 'span' })`
  ${theme({
    display: 'inline-flex',
    alignItems: 'center',
    flex: 'none',
    color: 'link'
  })};
`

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

export const CopyFieldView = ({ label, value, copied, copy }) => (
  <>
    <Field type='button' aria-label={`Copy ${label}`} onClick={copy}>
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
      <Action aria-hidden='true'>
        {copied ? <Check size={ICON_SIZE} /> : <Copy size={ICON_SIZE} />}
      </Action>
    </Field>
    <span role='status' aria-live='polite' css={visuallyHiddenCss}>
      {copied ? `Copied ${label}` : ''}
    </span>
  </>
)

export const CopyField = ({ label, value, onCopy }) => {
  const [copied, copy] = useCopyField({ value, onCopy })
  return (
    <CopyFieldView label={label} value={value} copied={copied} copy={copy} />
  )
}
