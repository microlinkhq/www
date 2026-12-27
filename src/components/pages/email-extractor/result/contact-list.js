import React from 'react'
import { Check, Copy } from 'lucide-react'
import styled from 'styled-components'
import { theme, touchTargets } from 'theme'
import Box from 'components/elements/Box'
import { Button } from 'components/elements/Button/Button'
import Flex from 'components/elements/Flex'
import Text from 'components/elements/Text'
import { ToolSheet } from 'components/patterns/Tools/ToolSurface'
import { useCopiedFlag } from 'components/hook/use-copied-flag'

export const MAX_ROWS = 100

const ICON_SIZE = 16
const LIST_MAX_HEIGHT = '360px'

const CopyIconButton = styled(Box).attrs({ as: 'button', type: 'button' })(
  theme({
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    width: touchTargets.minHeight,
    height: touchTargets.minHeight,
    p: 0,
    border: 0,
    borderRadius: 2,
    bg: 'transparent',
    color: 'black60',
    cursor: 'pointer',
    _hover: { color: 'black', bg: 'black05' }
  }),
  {
    touchAction: 'manipulation',
    '&:focus-visible': {
      outline: '2px solid currentColor',
      outlineOffset: '-2px'
    }
  }
)

const ContactRow = ({ value, onCopy }) => {
  const [isCopied, markCopied] = useCopiedFlag()
  const Icon = isCopied ? Check : Copy

  return (
    <Flex
      as='li'
      css={theme({
        alignItems: 'center',
        justifyContent: 'space-between',
        pl: 3,
        borderTop: 1,
        borderTopColor: 'black05'
      })}
    >
      <Text
        as='span'
        css={theme({
          minWidth: 0,
          py: 2,
          fontSize: 1,
          fontVariantNumeric: 'tabular-nums',
          overflowWrap: 'anywhere'
        })}
      >
        {value}
      </Text>
      <CopyIconButton
        aria-label={`Copy ${value}`}
        onClick={() => onCopy(value, markCopied)}
      >
        <Icon size={ICON_SIZE} aria-hidden />
      </CopyIconButton>
    </Flex>
  )
}

export const ContactList = ({
  title,
  copyAllLabel,
  values,
  emptyText,
  onCopy,
  onCopyAll
}) => (
  <ToolSheet as='section' css={theme({ minWidth: 0, bg: 'white' })}>
    <Flex
      css={theme({
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 3,
        p: 3,
        minHeight: '72px'
      })}
    >
      <Text
        as='h3'
        css={theme({ fontWeight: 'bold', fontVariantNumeric: 'tabular-nums' })}
      >
        {title}
      </Text>
      {values.length > 0 && (
        <Button type='button' aria-label={copyAllLabel} onClick={onCopyAll}>
          Copy all
        </Button>
      )}
    </Flex>
    {values.length === 0
      ? (
        <Text as='p' css={theme({ px: 3, pb: 3, fontSize: 1, color: 'black60' })}>
          {emptyText}
        </Text>
        )
      : (
        <Box
          as='ul'
          css={theme({
            listStyle: 'none',
            m: 0,
            p: 0,
            maxHeight: LIST_MAX_HEIGHT,
            overflowY: 'auto'
          })}
        >
          {values.slice(0, MAX_ROWS).map(value => (
            <ContactRow key={value} value={value} onCopy={onCopy} />
          ))}
        </Box>
        )}
    {values.length > MAX_ROWS && (
      <Text
        as='p'
        css={theme({
          p: 3,
          fontSize: 0,
          color: 'black60',
          borderTop: 1,
          borderTopColor: 'black05'
        })}
      >
        Showing the first {MAX_ROWS} of {values.length.toLocaleString('en-US')}.
        Copy all and the CSV include every one.
      </Text>
    )}
  </ToolSheet>
)
