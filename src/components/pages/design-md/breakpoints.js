import React from 'react'
import styled from 'styled-components'
import { theme } from 'theme'
import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import Text from 'components/elements/Text'
import { Missing, Mono, plural, Section } from './shared'
import { CopyButton } from './copy'

export const TIERS = [
  {
    name: 'Small',
    token: 'sm',
    device: 'Large phone',
    anchor: 640,
    from: 480,
    to: 720
  },
  {
    name: 'Medium',
    token: 'md',
    device: 'Tablet',
    anchor: 768,
    from: 720,
    to: 900
  },
  {
    name: 'Large',
    token: 'lg',
    device: 'Laptop',
    anchor: 1024,
    from: 900,
    to: 1150
  },
  {
    name: 'Extra large',
    token: 'xl',
    device: 'Desktop',
    anchor: 1280,
    from: 1150,
    to: 1400
  },
  {
    name: 'Extra extra large',
    token: '2xl',
    device: 'Wide screen',
    anchor: 1536,
    from: 1400,
    to: Infinity
  }
]

const nearestTo = (values, anchor) =>
  values.reduce(
    (best, value) =>
      best === undefined || Math.abs(value - anchor) < Math.abs(best - anchor)
        ? value
        : best,
    undefined
  )

export const tiersOf = breakpoints =>
  TIERS.map(tier => ({
    ...tier,
    value: nearestTo(
      breakpoints.filter(value => value >= tier.from && value < tier.to),
      tier.anchor
    )
  }))

const mediaQueryOf = value => `@media (min-width: ${value}px)`

const Cell = styled(Text).attrs({ as: 'td' })`
  ${theme({
    py: 2,
    pr: 3,
    textAlign: 'left',
    borderBottom: 1,
    borderColor: 'black10',
    fontSize: 1,
    fontWeight: 'normal',
    color: 'black80',
    verticalAlign: 'middle'
  })}
`

const HeaderCell = styled(Cell).attrs({ as: 'th' })`
  ${theme({ fontWeight: 'bold' })}
`

const Dimension = ({ value }) =>
  value === undefined
    ? (
      <Missing>None</Missing>
      )
    : (
      <CopyButton value={mediaQueryOf(value)} label={`breakpoint ${value}px`}>
        <Mono>≥{value}px</Mono>
      </CopyButton>
      )

const TierTable = ({ tiers, smallest }) => (
  <Box css={theme({ overflowX: 'auto', minWidth: 0 })}>
    <Box as='table' css={theme({ width: '100%', borderCollapse: 'collapse' })}>
      <thead>
        <tr>
          <HeaderCell>Breakpoint</HeaderCell>
          <HeaderCell>Token</HeaderCell>
          <HeaderCell>Device</HeaderCell>
          <HeaderCell>Dimensions</HeaderCell>
        </tr>
      </thead>
      <tbody>
        <tr>
          <Cell>Extra small</Cell>
          <Cell>
            <Mono>xs</Mono>
          </Cell>
          <Cell>Phone</Cell>
          <Cell>
            {smallest === undefined
              ? (
                <Missing>None</Missing>
                )
              : (
                <Mono>&lt;{smallest}px</Mono>
                )}
          </Cell>
        </tr>
        {tiers.map(({ name, token, device, value }) => (
          <tr key={token}>
            <Cell>{name}</Cell>
            <Cell>
              <Mono>{token}</Mono>
            </Cell>
            <Cell>{device}</Cell>
            <Cell>
              <Dimension value={value} />
            </Cell>
          </tr>
        ))}
      </tbody>
    </Box>
  </Box>
)

const OtherQueries = ({ values }) =>
  values.length > 0 && (
    <Box css={theme({ pt: 3 })}>
      <Text as='p' css={theme({ fontSize: 0, color: 'black60', pb: 2 })}>
        {values.length} more{' '}
        {plural(values.length, 'media query', 'media queries')} the page uses
      </Text>
      <Flex css={theme({ flexWrap: 'wrap', gap: 1 })}>
        {values.map(value => (
          <CopyButton
            key={value}
            value={mediaQueryOf(value)}
            label={`breakpoint ${value}px`}
            css={theme({
              px: 2,
              borderRadius: 2,
              border: 1,
              borderColor: 'black10',
              bg: 'white'
            })}
          >
            <Mono>{value}</Mono>
          </CopyButton>
        ))}
      </Flex>
    </Box>
  )

export const Breakpoints = ({ brand }) => {
  const breakpoints = [...new Set(brand.layout?.breakpoints ?? [])].sort(
    (left, right) => left - right
  )
  const maxWidth = brand.layout?.maxWidth
  if (breakpoints.length === 0 && !maxWidth) return null
  const tiers = tiersOf(breakpoints)
  const tierValues = new Set(tiers.map(({ value }) => value))
  const smallest = tiers.find(({ value }) => value !== undefined)?.value
  return (
    <Section
      title='Breakpoints'
      hint={`${breakpoints.length} ${plural(
        breakpoints.length,
        'media query',
        'media queries'
      )}, grouped into tiers`}
    >
      <TierTable tiers={tiers} smallest={smallest} />
      <OtherQueries
        values={breakpoints.filter(value => !tierValues.has(value))}
      />
      {maxWidth && (
        <Box css={theme({ pt: 3 })}>
          <CopyButton
            value={`max-width: ${maxWidth}px;`}
            label={`content max width ${maxWidth}px`}
          >
            <Mono>content stops growing at {maxWidth}px</Mono>
          </CopyButton>
        </Box>
      )}
    </Section>
  )
}
