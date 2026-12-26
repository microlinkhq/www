import { theme, cx, radii, borders, space } from 'theme'
import {
  FadeBackground,
  FadeBackgroundProvider
} from '../FadeBackground/FadeBackground'
import { childrenTextAll } from 'helpers/children-text-all'
import styled, { css } from 'styled-components'
import { aspectRatio } from 'helpers/aspect-ratio'
import { wordBreak } from 'helpers/style'
import { blinkCursorLayoutStyle, blinkCursorStyle } from './blink-cursor'
import React, { useMemo, useRef } from 'react'

import CodeCopy from '../Codecopy'
import Text from '../Text'
import Box from '../Box'

const TerminalWindow = styled(Box)`
  position: relative;
  overflow: auto;
  border-radius: ${radii[3]};
  border: ${borders[1]};
  border-color: ${cx('black10')};
  background: ${cx('white')};
  color: ${cx('black')};
`

export const { width: TERMINAL_WIDTH, height: TERMINAL_HEIGHT } = aspectRatio([
  '100%',
  0.48,
  0.68,
  0.68
])

const fromString = text => {
  if (Array.isArray(text)) return text

  const lines = text.split(/\r?\n/)

  const keyedLines = lines.map((item, index) => ({
    id: `${item}-${index}`,
    item,
    newline: index < lines.length - 1
  }))

  return keyedLines.map(({ id, item, newline }) => (
    <span key={id}>
      {item}
      {newline ? '\n' : null}
    </span>
  ))
}

const TerminalHeader = styled('div')`
  background: white;
  border-top-right-radius: ${radii[3]};
  border-top-left-radius: ${radii[3]};
  display: flex;
  align-items: center;
  padding: 1rem;
  position: sticky;
  height: 36px;
  top: 0;
  z-index: 2;

  ${props =>
    props.$flush &&
    css`
      padding: 0;
      height: fit-content;
      min-height: 36px;
      flex-shrink: 0;
      align-items: stretch;
      overflow: visible;
      background: ${cx('gray1')};
      border-bottom: ${borders[1]};
      border-bottom-color: ${cx('black10')};
    `}
`

const TerminalTitleWrapper = styled('div')`
  display: flex;
  justify-content: center;
  flex: 1;
`

const TerminalHeaderSpacer = styled('div')`
  flex: 1;
`

const TerminalTitle = ({ children }) => (
  <TerminalTitleWrapper>
    <Text
      css={theme({
        color: 'black40',
        fontSize: 0
      })}
    >
      {children}
    </Text>
  </TerminalTitleWrapper>
)

const firstLineBesideAction = css`
  .code-line:first-child {
    box-sizing: border-box;
    padding-right: ${space[4]};
  }
`

export const TerminalText = styled('div')`
  padding: ${props =>
    props.$autoHeight ? `${space[3]} 8px` : '0 8px 8px 8px'};
  padding-top: ${props =>
    props.$compactAction || props.$autoHeight || props.$flushHeader
      ? space[3]
      : 0};
  padding-right: ${props => (props.$centeredAction ? space[5] : '8px')};
  overflow: visible;
  font-size: 13px;
  line-height: 20px;
  border-bottom-right-radius: 4px;
  border-bottom-left-radius: 4px;
  align-items: center;
  position: relative;

  code > span {
    padding: 0 8px;
  }

  div > span {
    padding: 0 8px;
  }

  ${props =>
    props.$compactAction && !props.$centeredAction && firstLineBesideAction}

  > div {
    width: 100%;
  }

  ${theme({
    fontWeight: 'normal',
    fontFamily: 'mono'
  })}
`

const TerminalTextWrapper = styled('div')`
  ${wordBreak};
  hyphens: none;
  overflow: auto;
  width: 100%;
  white-space: ${props => (props.$wrap ? 'pre-wrap' : 'pre')};
  &::before {
    content: ${props => (props.$shellSymbol ? `'${props.$shellSymbol} '` : '')};
  }
  ${props => props.$blinkCursor && blinkCursorLayoutStyle}
  ${props => props.$blinkCursor && blinkCursorStyle}
`

const getHeaderLayout = ({
  title,
  headerContent,
  showHeader,
  showTitle,
  showAction,
  compactAction
}) => {
  const hasTitle = showTitle && title
  const hasHeaderContent = Boolean(headerContent)
  const useCompactAction =
    compactAction && showHeader && !hasTitle && !hasHeaderContent && showAction
  const renderHeader =
    showHeader &&
    (hasHeaderContent || (!useCompactAction && (hasTitle || showAction)))

  return { hasTitle, hasHeaderContent, useCompactAction, renderHeader }
}

const TerminalHeaderTitle = ({ title, hasTitle }) =>
  hasTitle
    ? (
      <TerminalTitle>{title}</TerminalTitle>
      )
    : (
      <TerminalHeaderSpacer aria-hidden='true' />
      )

const TerminalHeaderAction = ({ ActionComponent, text, hasHeaderContent }) =>
  hasHeaderContent
    ? (
      <Box
        css={theme({
          display: ['none', 'flex', 'flex', 'flex'],
          alignItems: 'center',
          px: 3,
          flexShrink: 0,
          position: 'relative',
          zIndex: 2,
          overflow: 'visible'
        })}
      >
        <ActionComponent text={text} />
      </Box>
      )
    : (
      <ActionComponent text={text} />
      )

const COMPACT_ACTION_POSITION = { position: 'absolute', zIndex: 2 }

const CENTERED_ACTION = {
  ...COMPACT_ACTION_POSITION,
  display: 'flex',
  alignItems: 'center',
  top: 0,
  bottom: 0,
  right: 3
}

const CORNER_ACTION = { ...COMPACT_ACTION_POSITION, top: 2, right: 2 }

export const actionPlacement = centered =>
  centered ? CENTERED_ACTION : CORNER_ACTION

const TerminalProvider = ({
  ActionComponent = CodeCopy,
  text,
  children,
  title,
  header,
  headerContent,
  contentId,
  contentRole,
  contentLabelledBy,
  showFade = true,
  showHeader = true,
  showTitle = true,
  showAction = true,
  compactAction = false,
  centerAction = false,
  autoHeight = false,
  ...props
}) => {
  const containerRef = useRef(null)
  const { hasTitle, hasHeaderContent, useCompactAction, renderHeader } =
    getHeaderLayout({
      title,
      headerContent,
      showHeader,
      showTitle,
      showAction,
      compactAction
    })

  return (
    <FadeBackgroundProvider containerRef={containerRef}>
      <TerminalWindow
        ref={containerRef}
        css={theme(
          autoHeight
            ? { width: '100%', height: 'auto', minHeight: 0 }
            : { width: TERMINAL_WIDTH }
        )}
        {...props}
      >
        {renderHeader && (
          <TerminalHeader {...header} $flush={hasHeaderContent}>
            {hasHeaderContent
              ? (
                <Box css={theme({ flex: 1, minWidth: 0 })}>{headerContent}</Box>
                )
              : (
                <TerminalHeaderTitle title={title} hasTitle={hasTitle} />
                )}
            {showAction && ActionComponent && (
              <TerminalHeaderAction
                ActionComponent={ActionComponent}
                text={text}
                hasHeaderContent={hasHeaderContent}
              />
            )}
          </TerminalHeader>
        )}

        {useCompactAction && ActionComponent && (
          <Box css={theme(actionPlacement(centerAction))}>
            <ActionComponent text={text} />
          </Box>
        )}

        {showFade && (
          <FadeBackground.Top $offsetTop={useCompactAction ? 0 : undefined} />
        )}
        <TerminalText
          id={contentId}
          role={contentRole}
          aria-labelledby={contentLabelledBy}
          $compactAction={useCompactAction}
          $flushHeader={hasHeaderContent}
          $autoHeight={autoHeight}
          $centeredAction={useCompactAction && centerAction}
        >
          {children}
        </TerminalText>
        {showFade && <FadeBackground.Bottom />}
      </TerminalWindow>
    </FadeBackgroundProvider>
  )
}

const Terminal = ({
  children,
  shellSymbol = false,
  blinkCursor = true,
  autoHeight = false,
  text: textProp,
  ...props
}) => {
  const content = useMemo(
    () => (typeof children === 'string' ? fromString(children) : children),
    [children]
  )
  const text = textProp ?? childrenTextAll(children)

  return (
    <TerminalProvider text={text} autoHeight={autoHeight} {...props}>
      <TerminalTextWrapper
        $shellSymbol={shellSymbol}
        $blinkCursor={blinkCursor}
        $wrap={autoHeight && !blinkCursor}
      >
        {content}
      </TerminalTextWrapper>
    </TerminalProvider>
  )
}

Terminal.width = TERMINAL_WIDTH
Terminal.height = TERMINAL_HEIGHT

export default Terminal
