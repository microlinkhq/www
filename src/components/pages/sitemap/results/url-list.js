import React, { useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import styled from 'styled-components'
import { theme, touchTargets } from 'theme'
import Box from 'components/elements/Box'
import Text from 'components/elements/Text'
import { Link } from 'components/elements/Link'
import { formatLastmod } from 'helpers/format-date'

const ROW_HEIGHT = 44
const VIEWPORT_ROWS = 12

const UrlRowItem = styled(Box)`
  a::after {
    content: '';
    position: absolute;
    inset: 0;
  }
`

const UrlRow = ({ url, lastmod }) => (
  <UrlRowItem
    as='li'
    css={theme({
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      minHeight: touchTargets.minHeight,
      px: 3,
      borderBottom: 1,
      borderBottomColor: 'black05',
      position: 'relative',
      minWidth: 0,
      _hover: { bg: 'gray1' }
    })}
  >
    <Link
      href={url}
      externalIcon={false}
      css={theme({
        fontFamily: 'mono',
        fontSize: 1,
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        whiteSpace: 'nowrap',
        minWidth: 0,
        flex: 1,
        pr: 2
      })}
    >
      {url}
    </Link>
    {lastmod && (
      <Text
        as='time'
        dateTime={lastmod}
        css={theme({
          flexShrink: 0,
          pr: 2,
          fontSize: 0,
          color: 'black60',
          whiteSpace: 'nowrap',
          fontVariantNumeric: 'tabular-nums'
        })}
      >
        {formatLastmod(lastmod) ?? lastmod}
      </Text>
    )}
    <Box
      as='span'
      aria-hidden
      css={theme({
        color: 'black40',
        flexShrink: 0,
        display: 'flex'
      })}
    >
      <ArrowUpRight size={16} />
    </Box>
  </UrlRowItem>
)

export const UrlList = ({ pages }) => {
  const [scrollTop, setScrollTop] = useState(0)
  const start = Math.max(0, Math.floor(scrollTop / ROW_HEIGHT) - 2)
  const visible = pages.slice(start, start + VIEWPORT_ROWS + 4)

  return (
    <Box
      css={theme({
        maxHeight: `${ROW_HEIGHT * VIEWPORT_ROWS}px`,
        overflowY: 'auto',
        overscrollBehavior: 'contain'
      })}
      onScroll={event => setScrollTop(event.currentTarget.scrollTop)}
    >
      <Box
        css={{ height: `${pages.length * ROW_HEIGHT}px`, position: 'relative' }}
      >
        <Box
          as='ul'
          css={theme({
            listStyle: 'none',
            m: 0,
            p: 0,
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            transform: `translateY(${start * ROW_HEIGHT}px)`
          })}
        >
          {visible.map(page => (
            <UrlRow key={page.url} {...page} />
          ))}
        </Box>
      </Box>
    </Box>
  )
}
