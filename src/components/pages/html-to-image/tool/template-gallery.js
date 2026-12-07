import React from 'react'
import { layout, theme, SECTION_VERTICAL_SPACING } from 'theme'

import Box from 'components/elements/Box'
import Container from 'components/elements/Container'
import Flex from 'components/elements/Flex'
import Subhead from 'components/elements/Subhead'
import Text from 'components/elements/Text'
import Caption from 'components/patterns/Caption/Caption'
import { fillVariables } from 'helpers/html-to-image'

import { templateHref } from '../shared'
import { TEMPLATES } from '../templates'
import { fitScale, frameVisibility } from './output-pane'
import { canReplaceHtml } from './source-pane'
import { useElementSize } from './use-element-size'

const THUMBNAIL_RATIO = '1200 / 630'
const TOOL_ID = 'tool'

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)'

export const scrollBehavior = () =>
  globalThis.matchMedia?.(REDUCED_MOTION_QUERY).matches === true
    ? 'auto'
    : 'smooth'

const scrollToTool = () => {
  const tool = globalThis.document?.getElementById(TOOL_ID)
  tool?.focus({ preventScroll: true })
  tool?.scrollIntoView({ behavior: scrollBehavior() })
}

export const isPlainClick = event =>
  event.button === 0 &&
  !event.metaKey &&
  !event.ctrlKey &&
  !event.shiftKey &&
  !event.altKey

export const followTemplateLink = (event, template, onPick) => {
  if (!isPlainClick(event)) return
  event.preventDefault()
  if (!canReplaceHtml(template)) return
  onPick()
  scrollToTool()
}

const TemplateThumbnail = ({ html, width, height }) => {
  const [ref, bounds] = useElementSize()
  const scale = fitScale({ width, height }, bounds)

  return (
    <Flex
      ref={ref}
      aria-hidden
      css={theme({
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
        bg: 'gray0',
        borderRadius: 3,
        boxShadow: 1
      })}
      style={{ aspectRatio: THUMBNAIL_RATIO }}
    >
      <Box
        css={theme({ flexShrink: 0, overflow: 'hidden' })}
        style={{ width: width * scale, height: height * scale }}
      >
        <iframe
          title='Template preview'
          srcDoc={html}
          sandbox=''
          loading='lazy'
          tabIndex={-1}
          width={width}
          height={height}
          style={{
            border: 0,
            visibility: frameVisibility(scale),
            transform: `scale(${scale})`,
            transformOrigin: '0 0',
            pointerEvents: 'none'
          }}
        />
      </Box>
    </Flex>
  )
}

const TemplateCard = ({ item, template, onPick }) => (
  <Box
    as='a'
    href={templateHref(item.value)}
    onClick={event =>
      followTemplateLink(event, template, () => onPick(item.value))}
    css={theme({
      display: 'flex',
      flexDirection: 'column',
      gap: 2,
      minWidth: 0,
      color: 'black',
      textDecoration: 'none',
      borderRadius: 3,
      '&:hover': { color: 'link' },
      '&:focus-visible': {
        outline: '2px solid',
        outlineColor: 'link',
        outlineOffset: '4px'
      }
    })}
  >
    <TemplateThumbnail
      html={fillVariables(item.html, item.variables)}
      width={item.options.width}
      height={item.options.height}
    />
    <Text as='span' css={theme({ fontWeight: 'bold', fontSize: 1 })}>
      {item.label}
    </Text>
  </Box>
)

export const TemplateGallery = ({ template, onPick }) => (
  <Container
    as='section'
    id='templates'
    css={theme({
      alignItems: 'center',
      width: '100%',
      maxWidth: layout.large,
      py: SECTION_VERTICAL_SPACING
    })}
  >
    <Subhead>Open Graph image templates</Subhead>
    <Caption forwardedAs='p' css={theme({ pt: [3, 3, 4, 4], px: [4, 0] })}>
      Start from a social card that already works as a link preview. Each one is
      plain HTML and CSS, so every word and color is yours to change.
    </Caption>
    <Box
      as='ul'
      css={theme({
        display: 'grid',
        gridTemplateColumns: ['1fr', '1fr 1fr', '1fr 1fr 1fr', '1fr 1fr 1fr'],
        gap: [3, 3, 4, 4],
        width: '100%',
        pt: [4, 4, 5, 5],
        px: [3, 3, 0, 0],
        m: 0,
        listStyle: 'none'
      })}
    >
      {TEMPLATES.map(item => (
        <li key={item.value}>
          <TemplateCard item={item} template={template} onPick={onPick} />
        </li>
      ))}
    </Box>
  </Container>
)
