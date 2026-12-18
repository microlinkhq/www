import React from 'react'
import { layout, theme, toPx } from 'theme'

import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import { TOOLBAR_PRIMARY_HEIGHTS } from 'components/elements/Toolbar'
import { H3, Ul } from 'components/markdown'

import { groupByTag } from './group-by-tag'
import { ChangelogTag } from 'components/patterns/ChangelogTag'

const GUTTER_WIDTH = toPx(130)
const MONTH_HEIGHT = toPx(56)
const MONTH_MARGIN_TOPS = [0, toPx(33)]
const MONTH_MARGIN_BOTTOMS = [0, toPx(17)]
const TAG_TOPS = TOOLBAR_PRIMARY_HEIGHTS.map(
  height => `calc(${height} + ${MONTH_HEIGHT})`
)

const Row = ({ as, label, children, contentCss, rowCss }) => (
  <Flex
    as={as}
    css={theme({
      flexDirection: ['column', 'column', 'row'],
      width: '100%',
      maxWidth: [
        layout.small,
        layout.small,
        layout.normal,
        `calc(${layout.normal} + ${GUTTER_WIDTH})`
      ],
      mx: 'auto',
      pr: [0, 0, 0, GUTTER_WIDTH],
      ...rowCss
    })}
  >
    <Box css={theme({ width: ['auto', 'auto', GUTTER_WIDTH], flexShrink: 0 })}>
      {label && (
        <Box
          css={theme({
            position: ['static', 'static', 'sticky'],
            top: TAG_TOPS,
            pl: [4, 4, 0],
            pr: [0, 0, 3],
            pb: [2, 2, 0],
            textAlign: ['left', 'left', 'right']
          })}
        >
          {label}
        </Box>
      )}
    </Box>
    <Box css={theme({ flex: 1, minWidth: 0, ...contentCss })}>{children}</Box>
  </Flex>
)

export const ChangelogMonth = props => (
  <Row
    rowCss={{
      position: 'sticky',
      top: TOOLBAR_PRIMARY_HEIGHTS,
      zIndex: 1,
      height: MONTH_HEIGHT,
      mt: MONTH_MARGIN_TOPS,
      mb: MONTH_MARGIN_BOTTOMS,
      justifyContent: 'center',
      alignItems: ['stretch', 'stretch', 'center'],
      bg: 'white',
      color: 'black'
    }}
    contentCss={{
      flex: ['none', 'none', 1],
      '& > h3': { marginTop: 0, marginBottom: 0 }
    }}
  >
    <H3 {...props} />
  </Row>
)

export const ChangelogList = ({ children }) => (
  <Box as='ul' css={theme({ m: 0, p: 0, listStyle: 'none' })}>
    {groupByTag(children).map(({ tag, entries }) => (
      <Row
        as='li'
        key={entries[0].key}
        label={tag && <ChangelogTag>{tag}</ChangelogTag>}
        contentCss={{
          borderLeft: 2,
          borderLeftColor: 'black10'
        }}
      >
        <Ul css={theme({ my: 0, pb: 0, listStyleType: 'disc' })}>{entries}</Ul>
      </Row>
    ))}
  </Box>
)
