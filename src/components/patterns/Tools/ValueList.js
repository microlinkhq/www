import React from 'react'
import { Check, Copy } from 'lucide-react'
import styled from 'styled-components'
import { theme, touchTargets } from 'theme'
import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import Text from 'components/elements/Text'
import { ToolSheet } from 'components/patterns/Tools/ToolSurface'
import { useCopiedFlag } from 'components/hook/use-copied-flag'

export const MAX_ROWS = 100

const ICON_SIZE = 16
export const LIST_MAX_HEIGHT = '360px'
const THUMBNAIL_SIZE = '44px'
const THUMBNAIL_IMAGE_SIZE = 36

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

const Thumbnail = ({ url }) => (
  <Flex
    css={theme({
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
      width: THUMBNAIL_SIZE,
      height: THUMBNAIL_SIZE,
      borderRadius: 2,
      bg: 'black10',
      overflow: 'hidden'
    })}
  >
    <img
      src={url}
      alt=''
      width={THUMBNAIL_IMAGE_SIZE}
      height={THUMBNAIL_IMAGE_SIZE}
      loading='lazy'
      decoding='async'
      referrerPolicy='no-referrer'
      css={{ objectFit: 'contain' }}
    />
  </Flex>
)

const ValueRow = ({
  item: { value, label = value, detail, thumbnail },
  onCopy
}) => {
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
      <Flex css={theme({ alignItems: 'center', gap: 3, minWidth: 0, py: 2 })}>
        {thumbnail && <Thumbnail url={thumbnail} />}
        <Text
          as='span'
          css={theme({
            minWidth: 0,
            fontSize: 1,
            fontVariantNumeric: 'tabular-nums',
            overflowWrap: 'anywhere'
          })}
        >
          {label}
          {detail && (
            <Box as='span' css={theme({ display: 'block', color: 'black60' })}>
              {detail}
            </Box>
          )}
        </Text>
      </Flex>
      <CopyIconButton
        aria-label={`Copy ${label}`}
        onClick={() => onCopy(value, markCopied)}
      >
        <Icon size={ICON_SIZE} aria-hidden />
      </CopyIconButton>
    </Flex>
  )
}

export const ValueList = ({ items, onCopy }) => (
  <ToolSheet css={theme({ minWidth: 0, bg: 'white' })}>
    <Box
      as='ul'
      css={theme({
        listStyle: 'none',
        m: 0,
        p: 0,
        maxHeight: LIST_MAX_HEIGHT,
        overflowY: 'auto',
        '& > li:first-of-type': { borderTop: 0 }
      })}
    >
      {items.slice(0, MAX_ROWS).map(item => (
        <ValueRow key={item.value} item={item} onCopy={onCopy} />
      ))}
    </Box>
    {items.length > MAX_ROWS && (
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
        Showing the first {MAX_ROWS} of {items.length.toLocaleString('en-US')}.
        Copy all and the CSV include every one.
      </Text>
    )}
  </ToolSheet>
)
