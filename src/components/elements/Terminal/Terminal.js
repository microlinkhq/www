import {
  theme,
  speed,
  toMs,
  timings,
  cx,
  colors,
  radii,
  borders,
  space
} from 'theme'
import {
  FadeBackground,
  FadeBackgroundProvider
} from '../FadeBackground/FadeBackground'
import { childrenTextAll } from 'helpers/children-text-all'
import styled, { css, keyframes } from 'styled-components'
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

const createBgAnimation = color => keyframes`
from {
  background: transparent;
}
to {
  background: ${color};
}
`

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

const animationStyle = css`
  background: transparent;
  animation-name: ${props => createBgAnimation(cx(props.color))};
  animation-timing-function: ${timings.long};
  animation-fill-mode: both;
  animation-direction: alternate;
  animation-iteration-count: infinite;
`

export const TerminalButton = styled('div')`
  border-radius: 50px;
  width: 12px;
  height: 12px;

  border: 1px solid;
  border-color: ${colors.black10};
  background: ${props => cx(props.color)};
  ${({ $loading }) => $loading && animationStyle}
`

const animationSpeed = speed.slowly
const animationDuration = toMs(animationSpeed)
const animationDelay = (n = 1) => `${(animationSpeed / 2) * n}ms`

const TerminalButtonRed = ({ loading, ...props }) => (
  <TerminalButton
    color='fullscreen'
    $loading={loading}
    style={
      loading
        ? {
            animationDelay: animationDelay(1),
            animationDuration
          }
        : undefined
    }
    {...props}
  />
)

const TerminalButtonYellow = ({ loading, ...props }) => (
  <TerminalButton
    $loading={loading}
    style={Object.assign(
      { margin: '0 4px' },
      loading && { animationDelay: animationDelay(2), animationDuration }
    )}
    color='minimize'
    {...props}
  />
)

const TerminalButtonGreen = ({ loading, ...props }) => (
  <TerminalButton
    $loading={loading}
    color='close'
    style={
      loading
        ? {
            animationDelay: animationDelay(3),
            animationDuration
          }
        : undefined
    }
    {...props}
  />
)

TerminalButton.Green = TerminalButtonGreen
TerminalButton.Yellow = TerminalButtonYellow
TerminalButton.Red = TerminalButtonRed

const TerminalTitleWrapper = styled('div')`
  display: flex;
  justify-content: center;
  flex: 1;
  margin-left: ${props => (props.$showWindowButtons ? '-3rem' : 0)};
`

const TerminalHeaderSpacer = styled('div')`
  flex: 1;
`

const TerminalWindowButtons = styled('div')`
  display: flex;
  align-items: center;

  ${props =>
    props.$flush &&
    css`
      padding: 0 ${space[3]};
      flex-shrink: 0;
      border-right: ${borders[1]};
      border-right-color: ${cx('black10')};
      ${theme({ display: ['none', 'flex', 'flex', 'flex'] })}
    `}
`

const TerminalTitle = ({ children, showWindowButtons = true }) => (
  <TerminalTitleWrapper $showWindowButtons={showWindowButtons}>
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

export const TerminalText = styled('div')`
  padding: ${props =>
    props.$autoHeight ? `${space[3]} 8px` : '0 8px 8px 8px'};
  padding-top: ${props =>
    props.$compactAction || props.$autoHeight || props.$flushHeader
      ? space[3]
      : 0};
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
  showWindowButtons,
  showTitle,
  showAction
}) => {
  const hasTitle = showTitle && title
  const hasHeaderContent = Boolean(headerContent)
  const useCompactAction =
    showHeader &&
    !showWindowButtons &&
    !hasTitle &&
    !hasHeaderContent &&
    showAction
  const renderHeader =
    showHeader &&
    (hasHeaderContent ||
      (!useCompactAction && (showWindowButtons || hasTitle || showAction)))

  return { hasTitle, hasHeaderContent, useCompactAction, renderHeader }
}

const TerminalHeaderTitle = ({ title, hasTitle, showWindowButtons }) => (
  <>
    {hasTitle && (
      <TerminalTitle showWindowButtons={showWindowButtons}>
        {title}
      </TerminalTitle>
    )}
    {!hasTitle && showWindowButtons && (
      <TerminalHeaderSpacer aria-hidden='true' />
    )}
  </>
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

const TerminalProvider = ({
  ActionComponent = CodeCopy,
  text,
  children,
  loading = false,
  title,
  header,
  headerContent,
  contentId,
  contentRole,
  contentLabelledBy,
  showFade = true,
  showHeader = true,
  showWindowButtons = true,
  showTitle = true,
  showAction = true,
  autoHeight = false,
  ...props
}) => {
  const containerRef = useRef(null)
  const { hasTitle, hasHeaderContent, useCompactAction, renderHeader } =
    getHeaderLayout({
      title,
      headerContent,
      showHeader,
      showWindowButtons,
      showTitle,
      showAction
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
            {showWindowButtons && (
              <TerminalWindowButtons $flush={hasHeaderContent}>
                <TerminalButton.Red loading={loading} />
                <TerminalButton.Yellow loading={loading} />
                <TerminalButton.Green loading={loading} />
              </TerminalWindowButtons>
            )}
            {hasHeaderContent
              ? (
                <Box css={theme({ flex: 1, minWidth: 0 })}>{headerContent}</Box>
                )
              : (
                <TerminalHeaderTitle
                  title={title}
                  hasTitle={hasTitle}
                  showWindowButtons={showWindowButtons}
                />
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
          <Box
            css={theme({
              position: 'absolute',
              top: 2,
              right: 2,
              zIndex: 2
            })}
          >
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
