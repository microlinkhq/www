import React from 'react'
import { theme } from 'theme'
import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import Text from 'components/elements/Text'
import { TYPE_LEVELS } from 'helpers/design-md-tokens'
import { Canvas, Missing, Mono, plural, Section, toPx } from './shared'
import { FONT_STATUS, fontStackOf } from './use-brand-fonts'

const BODY_LEVELS = new Set(['lead', 'body', 'small'])
const BODY_SAMPLE = 'The quick brown fox jumps over the lazy dog, 0123456789.'
const CODE_SAMPLE = 'const answer = await brand(url)'

const STATUS_LABEL = {
  [FONT_STATUS.loading]: 'loading…',
  [FONT_STATUS.loaded]: 'file loaded',
  [FONT_STATUS.failed]: 'file blocked, showing fallback',
  [FONT_STATUS.system]: 'no file, system font'
}

const STATUS_COLOR = {
  [FONT_STATUS.loading]: 'black60',
  [FONT_STATUS.loaded]: 'green7',
  [FONT_STATUS.failed]: 'red8',
  [FONT_STATUS.system]: 'black60'
}

const sampleOf = (level, name) => {
  if (level === 'code') return CODE_SAMPLE
  return BODY_LEVELS.has(level) ? BODY_SAMPLE : name
}

const specLinesOf = (level, style) =>
  [
    `${level} · ${toPx(style.size)} · ${style.weight}`,
    [
      style.lineHeight ? `line ${toPx(style.lineHeight)}` : undefined,
      style.letterSpacing ? `tracking ${toPx(style.letterSpacing)}` : undefined
    ]
      .filter(Boolean)
      .join(' · ')
  ].filter(Boolean)

const FontList = ({ fonts, status }) => (
  <Flex
    as='ul'
    css={theme({
      flexDirection: 'column',
      gap: 2,
      m: 0,
      p: 0,
      pb: 3,
      listStyle: 'none'
    })}
  >
    {fonts.map(font => (
      <Flex
        as='li'
        key={font.family}
        css={theme({ gap: 2, alignItems: 'baseline', flexWrap: 'wrap' })}
      >
        <Text
          as='span'
          css={theme({ fontSize: 1, fontWeight: 'bold', color: 'black' })}
        >
          {font.family}
        </Text>
        <Mono>
          {[font.role, font.source, font.variable ? 'variable' : undefined]
            .filter(Boolean)
            .join(' · ')}
        </Mono>
        <Text
          as='span'
          css={theme({
            fontSize: 0,
            color: STATUS_COLOR[status[font.family]] ?? 'black60'
          })}
        >
          {STATUS_LABEL[status[font.family]] ??
            STATUS_LABEL[FONT_STATUS.loading]}
        </Text>
      </Flex>
    ))}
  </Flex>
)

const ScaleRow = ({ level, token, style, fonts, name }) => (
  <Flex
    css={theme({
      gap: [2, 4],
      py: 3,
      borderTop: 1,
      borderTopColor: 'black10',
      alignItems: ['flex-start', 'baseline'],
      flexDirection: ['column', 'row'],
      minWidth: 0
    })}
  >
    <Box css={theme({ flexShrink: 0, width: ['auto', '200px'] })}>
      <Text
        as='span'
        css={theme({
          fontSize: 0,
          fontWeight: 'bold',
          color: 'inherit',
          display: 'block'
        })}
      >
        {token}
      </Text>
      {specLinesOf(level, style).map(line => (
        <Text
          key={line}
          as='span'
          css={theme({
            fontSize: 0,
            fontFamily: 'mono',
            color: 'inherit',
            opacity: 0.7,
            display: 'block',
            whiteSpace: 'nowrap'
          })}
        >
          {line}
        </Text>
      ))}
    </Box>
    <Box
      css={theme({
        minWidth: 0,
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        whiteSpace: 'nowrap',
        maxWidth: '100%'
      })}
      style={{
        fontFamily: fontStackOf(fonts, style.font),
        fontSize: toPx(style.size),
        fontWeight: style.weight,
        lineHeight: style.lineHeight ? toPx(style.lineHeight) : 'normal',
        letterSpacing: style.letterSpacing
          ? toPx(style.letterSpacing)
          : 'normal'
      }}
    >
      {sampleOf(level, name)}
    </Box>
  </Flex>
)

export const Typography = ({ brand, name, fontStatus }) => {
  const fonts = brand.typography?.fonts ?? []
  const scale = brand.typography?.scale ?? {}
  const levels = TYPE_LEVELS.filter(([level]) => scale[level])
  return (
    <Section
      title='Typography'
      hint={`${fonts.length} ${plural(fonts.length, 'font')} · ${
        levels.length
      } ${plural(levels.length, 'style')}`}
    >
      {fonts.length > 0 && <FontList fonts={fonts} status={fontStatus} />}
      {levels.length === 0
        ? (
          <Missing>No type scale was read from this page.</Missing>
          )
        : (
          <Canvas
            brand={brand}
            css={theme({
              py: 0,
              px: [3, 4],
              border: 1,
              borderColor: 'black10',
              borderRadius: 3,
              overflow: 'hidden',
              minWidth: 0
            })}
          >
            {levels.map(([level, token]) => (
              <ScaleRow
                key={level}
                level={level}
                token={token}
                style={scale[level]}
                fonts={fonts}
                name={name}
              />
            ))}
          </Canvas>
          )}
    </Section>
  )
}
