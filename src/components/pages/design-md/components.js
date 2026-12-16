import React from 'react'
import styled from 'styled-components'
import { theme } from 'theme'
import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import { Canvas, Missing, Mono, Section, toPx } from './shared'
import { isPresent } from 'helpers/design-md-tokens'
import { fontStackOf } from './use-brand-fonts'

const FALLBACK_BODY_SIZE = 16
const NAV_LOGO_MAX_HEIGHT = 28

export const COMPONENT_NAMES = ['button', 'link', 'input', 'card', 'nav']

const paddingOf = padding =>
  Array.isArray(padding) ? padding.map(toPx).join(' ') : undefined

const hasNoVerticalPadding = padding =>
  Array.isArray(padding) && padding[0] === 0 && padding[2] === 0

const surfaceStyleOf = token => ({
  background: token.background ?? 'transparent',
  color: token.color ?? 'inherit',
  borderRadius:
    token.radius !== undefined && token.radius !== null
      ? toPx(token.radius)
      : undefined,
  padding: paddingOf(token.padding),
  fontSize: token.size ? toPx(token.size) : undefined,
  fontWeight: token.weight ?? undefined,
  border: token.border ?? 'none',
  boxShadow: token.shadow ?? undefined
})

const definedOnly = object =>
  Object.fromEntries(
    Object.entries(object).filter(
      ([, value]) => value !== undefined && value !== null
    )
  )

const StatefulButton = styled.button(({ $base, $hover, $focus }) => ({
  cursor: 'pointer',
  fontFamily: 'inherit',
  lineHeight: 1.2,
  transition: 'background 150ms, color 150ms, border-color 150ms',
  ...$base,
  '&:hover': $hover,
  '&:focus-visible': {
    outline: '2px solid currentColor',
    outlineOffset: '2px',
    ...$focus
  }
}))

const hoverStyleOf = hover =>
  definedOnly({
    background: hover?.background,
    color: hover?.color,
    borderColor: hover?.borderColor
  })

const focusStyleOf = focus => definedOnly({ outline: focus?.outline })

const Caption = ({ children }) => (
  <Mono
    css={theme({
      fontFamily: 'mono',
      fontSize: 0,
      color: 'inherit',
      opacity: 0.7,
      display: 'block',
      pt: 1
    })}
  >
    {children}
  </Mono>
)

const ButtonSample = ({ variant, token, forceHover }) => {
  const base = surfaceStyleOf(token)
  const hover = hoverStyleOf(token.hover)
  return (
    <Box>
      <StatefulButton
        type='button'
        $base={forceHover ? { ...base, ...hover } : base}
        $hover={hover}
        $focus={focusStyleOf(token.focus)}
      >
        {variant === 'primary' ? 'Get started' : 'Learn more'}
      </StatefulButton>
      <Caption>
        {variant}
        {forceHover ? ' · hover' : ''}
        {!forceHover && hasNoVerticalPadding(token.padding)
          ? ' · fixed height not measured'
          : ''}
      </Caption>
    </Box>
  )
}

const Buttons = ({ buttons }) => (
  <Flex css={theme({ gap: 4, flexWrap: 'wrap', alignItems: 'flex-start' })}>
    {['primary', 'secondary']
      .filter(variant => buttons?.[variant])
      .map(variant => (
        <React.Fragment key={variant}>
          <ButtonSample variant={variant} token={buttons[variant]} />
          {buttons[variant].hover && (
            <ButtonSample
              variant={variant}
              token={buttons[variant]}
              forceHover
            />
          )}
        </React.Fragment>
      ))}
  </Flex>
)

const LinkSample = ({ token }) => (
  <Box>
    <span
      style={{
        color: token.color,
        textDecoration: token.decoration ?? 'underline'
      }}
    >
      Read the documentation
    </span>
    <Caption>
      link{token.hover?.color ? ` · hover ${token.hover.color}` : ''}
    </Caption>
  </Box>
)

const InputSample = ({ token }) => (
  <Box css={theme({ flex: 1, minWidth: '200px' })}>
    <Box
      as='input'
      readOnly
      aria-label='Sample input'
      value='you@company.com'
      css={theme({ width: '100%', fontFamily: 'inherit' })}
      style={surfaceStyleOf(token)}
    />
    <Caption>input</Caption>
  </Box>
)

const CardSample = ({ token, brand }) => (
  <Box css={theme({ flex: 1, minWidth: '200px' })}>
    <Box style={surfaceStyleOf(token)}>
      <Box as='strong' css={theme({ display: 'block' })}>
        Card
      </Box>
      <Box
        as='span'
        css={theme({ display: 'block' })}
        style={{ color: brand.colors?.textMuted }}
      >
        A surface built from the card token.
      </Box>
    </Box>
    <Caption>card</Caption>
  </Box>
)

const NavSample = ({ token, brand }) => (
  <Box>
    <Flex
      css={theme({
        alignItems: 'center',
        justifyContent: 'space-between',
        px: 3,
        borderBottom: 1,
        borderBottomColor: 'black10'
      })}
      style={{
        height: isPresent(token.height) ? toPx(token.height) : undefined,
        background: token.background ?? brand.colors?.background
      }}
    >
      {brand.logo?.wordmark?.url
        ? (
          <img
            src={brand.logo.wordmark.url}
            alt=''
            height={Math.min(
              brand.logo.wordmark.height ?? NAV_LOGO_MAX_HEIGHT,
              NAV_LOGO_MAX_HEIGHT
            )}
          />
          )
        : (
          <strong>Brand</strong>
          )}
      <Flex
        css={theme({ gap: 3 })}
        style={{ color: brand.components?.link?.color }}
      >
        <span>Product</span>
        <span>Pricing</span>
      </Flex>
    </Flex>
    <Caption>
      {[
        'nav',
        isPresent(token.height) && toPx(token.height),
        token.sticky && 'sticky'
      ]
        .filter(Boolean)
        .join(' · ')}
    </Caption>
  </Box>
)

export const Components = ({ brand }) => {
  const components = brand.components ?? {}
  const body = brand.typography?.scale?.body
  const present = COMPONENT_NAMES.filter(name => components[name])
  return (
    <Section title='Components' hint='Rendered from the component tokens'>
      {present.length === 0
        ? (
          <Missing>No component tokens were read from this page.</Missing>
          )
        : (
          <Canvas brand={brand}>
            <Flex
              css={theme({ flexDirection: 'column', gap: 4 })}
              style={{
                fontFamily: body
                  ? fontStackOf(brand.typography?.fonts ?? [], body.font)
                  : undefined,
                fontSize: toPx(body?.size ?? FALLBACK_BODY_SIZE)
              }}
            >
              {components.nav && (
                <NavSample token={components.nav} brand={brand} />
              )}
              {components.button && <Buttons buttons={components.button} />}
              {components.link && <LinkSample token={components.link} />}
              {(components.input || components.card) && (
                <Flex
                  css={theme({
                    gap: 4,
                    flexWrap: 'wrap',
                    alignItems: 'flex-start'
                  })}
                >
                  {components.card && (
                    <CardSample token={components.card} brand={brand} />
                  )}
                  {components.input && <InputSample token={components.input} />}
                </Flex>
              )}
            </Flex>
          </Canvas>
          )}
      {present.length > 0 && present.length < COMPONENT_NAMES.length && (
        <Box css={theme({ pt: 2 })}>
          <Missing>
            Not read:{' '}
            {COMPONENT_NAMES.filter(name => !components[name]).join(', ')}.
          </Missing>
        </Box>
      )}
    </Section>
  )
}
