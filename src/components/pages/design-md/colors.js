import React from 'react'
import { theme } from 'theme'
import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import Text from 'components/elements/Text'
import {
  COLOR_ROLES,
  colorTokensOf,
  paletteOf,
  shareOf
} from 'helpers/design-md-tokens'
import { inkOn, Missing, Mono, plural, Section } from './shared'
import { CopyButton } from './copy'

const MIN_BAR_SHARE = 0.01
const HEX_VALUE = /^#[0-9a-f]{3,8}$/i

const ROLE_FIELDS = Object.fromEntries(
  COLOR_ROLES.map(([field, token]) => [token, field])
)

const roleFieldOf = token => ROLE_FIELDS[token]

const RoleSwatch = ({ token, value, caption, wide }) => (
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
      {caption}
    </Text>
  </CopyButton>
)

export const RoleStrip = ({ tokens, captionOf = roleFieldOf }) => (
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
      <RoleSwatch
        key={token}
        token={token}
        value={value}
        caption={captionOf(token)}
        wide={index === 0}
      />
    ))}
  </Box>
)

const EVEN_SHARE = 1

const usageLabel = usage => (usage === undefined ? '' : ` ${shareOf(usage)}`)

export const PaletteBar = ({ palette }) => (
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
          style={{
            background: hex,
            flex: Math.max(usage ?? EVEN_SHARE, MIN_BAR_SHARE)
          }}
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
              {hex}
              {usageLabel(usage)}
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
  const entries = colorVariablesOf(variables)
  if (entries.length === 0) return null
  return (
    <Box as='details' css={theme({ pt: 3 })}>
      <Text
        as='summary'
        css={theme({ pb: 2, fontSize: 0, color: 'link', cursor: 'pointer' })}
      >
        The {entries.length} {plural(entries.length, 'color variable')} declared
        by the page
      </Text>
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
    </Box>
  )
}

export const Colors = ({ brand }) => {
  const tokens = colorTokensOf(brand.colors)
  const roleCount = Object.keys(tokens).length
  const palette = paletteOf(brand.colors)
  return (
    <Section title='Colors' hint={`${roleCount} ${plural(roleCount, 'role')}`}>
      {roleCount === 0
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
