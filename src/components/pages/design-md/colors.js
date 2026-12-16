import React, { useState } from 'react'
import { theme } from 'theme'
import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import Text from 'components/elements/Text'
import { colorTokensOf } from 'helpers/design-md-tokens'
import { inkOn, Missing, Mono, Section, LinkButton } from './shared'
import { CopyButton } from './copy'

const PERCENT = 100
const MIN_BAR_SHARE = 0.01
const HEX_VALUE = /^#[0-9a-f]{3,8}$/i

const ROLE_FIELDS = {
  primary: 'primary',
  secondary: 'accent',
  background: 'background',
  surface: 'surface',
  'on-surface': 'text',
  'on-surface-variant': 'textMuted',
  outline: 'border',
  'inverse-surface': 'inverse'
}

const shareLabel = usage => {
  const percent = usage * PERCENT
  return percent < 1 ? '<1%' : `${Math.round(percent)}%`
}

const RoleSwatch = ({ token, value, wide }) => (
  <CopyButton
    value={value}
    label={`${token} ${value}`}
    css={theme({
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'flex-end',
      minWidth: 0,
      minHeight: '128px',
      p: 3,
      gap: 1
    })}
    style={{
      background: value,
      color: inkOn(value),
      gridColumn: wide ? 'span 2' : undefined
    }}
  >
    <Text
      as='span'
      css={theme({ fontSize: 0, fontWeight: 'bold', color: 'inherit' })}
    >
      {token}
    </Text>
    <Text
      as='span'
      css={theme({ fontSize: 0, fontFamily: 'mono', color: 'inherit' })}
    >
      {value}
    </Text>
    <Text
      as='span'
      css={theme({ fontSize: 0, color: 'inherit', opacity: 0.7 })}
    >
      {ROLE_FIELDS[token]}
    </Text>
  </CopyButton>
)

const RoleStrip = ({ tokens }) => (
  <Box
    css={theme({
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fill, minmax(128px, 1fr))',
      borderRadius: 3,
      overflow: 'hidden',
      border: 1,
      borderColor: 'black10'
    })}
  >
    {Object.entries(tokens).map(([token, value], index) => (
      <RoleSwatch key={token} token={token} value={value} wide={index === 0} />
    ))}
  </Box>
)

const PaletteBar = ({ palette }) => (
  <Box css={theme({ pt: 3 })}>
    <Flex
      aria-hidden
      css={theme({
        height: '16px',
        borderRadius: 2,
        overflow: 'hidden',
        border: 1,
        borderColor: 'black10'
      })}
    >
      {palette.map(({ hex, usage }) => (
        <Box
          key={hex}
          style={{ background: hex, flex: Math.max(usage, MIN_BAR_SHARE) }}
        />
      ))}
    </Flex>
    <Flex
      as='ul'
      css={theme({
        flexWrap: 'wrap',
        gap: 3,
        pt: 2,
        m: 0,
        p: 0,
        listStyle: 'none'
      })}
    >
      {palette.map(({ hex, usage }) => (
        <li key={hex}>
          <CopyButton
            value={hex}
            css={theme({ display: 'flex', alignItems: 'center', gap: 1 })}
          >
            <Box
              css={theme({
                width: '12px',
                height: '12px',
                borderRadius: 1,
                border: 1,
                borderColor: 'black10'
              })}
              style={{ background: hex }}
            />
            <Mono>
              {hex} {shareLabel(usage)}
            </Mono>
          </CopyButton>
        </li>
      ))}
    </Flex>
  </Box>
)

const colorVariablesOf = variables =>
  Object.entries(variables ?? {}).filter(([, value]) => HEX_VALUE.test(value))

const Variables = ({ variables }) => {
  const [expanded, setExpanded] = useState(false)
  const entries = colorVariablesOf(variables)
  if (entries.length === 0) return null
  return (
    <Box css={theme({ pt: 3 })}>
      <LinkButton
        aria-expanded={expanded}
        onClick={() => setExpanded(value => !value)}
        css={theme({ pb: 2, fontSize: 0 })}
      >
        {expanded ? 'Hide' : 'Show'} the {entries.length} color variables
        declared by the page
      </LinkButton>
      {expanded && (
        <Box
          as='ul'
          css={theme({
            display: 'grid',
            gridTemplateColumns: ['1fr', '1fr 1fr'],
            gap: 1,
            m: 0,
            p: 0,
            listStyle: 'none'
          })}
        >
          {entries.map(([name, value]) => (
            <Box as='li' key={name} css={theme({ minWidth: 0 })}>
              <CopyButton
                value={`${name}: ${value}`}
                css={theme({
                  display: 'flex',
                  alignItems: 'center',
                  gap: 2,
                  minWidth: 0,
                  maxWidth: '100%'
                })}
              >
                <Box
                  css={theme({
                    width: '12px',
                    height: '12px',
                    borderRadius: 1,
                    border: 1,
                    borderColor: 'black10',
                    flexShrink: 0
                  })}
                  style={{ background: value }}
                />
                <Mono
                  title={name}
                  css={theme({
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                    fontFamily: 'mono',
                    fontSize: 0,
                    color: 'black60'
                  })}
                >
                  {name} {value}
                </Mono>
              </CopyButton>
            </Box>
          ))}
        </Box>
      )}
    </Box>
  )
}

export const Colors = ({ brand }) => {
  const tokens = colorTokensOf(brand.colors)
  const palette = brand.colors?.palette ?? []
  return (
    <Section title='Colors' hint={`${Object.keys(tokens).length} roles`}>
      {Object.keys(tokens).length === 0
        ? (
          <Missing>No colors were read from this page.</Missing>
          )
        : (
          <RoleStrip tokens={tokens} />
          )}
      {palette.length > 0 && <PaletteBar palette={palette} />}
      <Variables variables={brand.colors?.variables} />
    </Section>
  )
}
