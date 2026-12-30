import { slug as slugger } from 'github-slugger'
import React, { createElement } from 'react'
import styled from 'styled-components'
import { colors, theme } from 'theme'

import Svg from '../../components/elements/Svg'

const PermalinkIcon = props => (
  <Svg viewBox='0 0 16 16' width='14px' {...props} css={theme({ ml: 2 })}>
    <g strokeWidth='1' fill='#000000' stroke='#000000'>
      <path
        fill='none'
        strokeLinecap='round'
        strokeLinejoin='round'
        strokeMiterlimit='10'
        d='M8.995,7.005 L8.995,7.005c1.374,1.374,1.374,3.601,0,4.975l-1.99,1.99c-1.374,1.374-3.601,1.374-4.975,0l0,0c-1.374-1.374-1.374-3.601,0-4.975 l1.748-1.698'
      />
      <path
        fill='none'
        stroke='#000000'
        strokeLinecap='round'
        strokeLinejoin='round'
        strokeMiterlimit='10'
        d='M7.005,8.995 L7.005,8.995c-1.374-1.374-1.374-3.601,0-4.975l1.99-1.99c1.374-1.374,3.601-1.374,4.975,0l0,0c1.374,1.374,1.374,3.601,0,4.975 l-1.748,1.698'
      />
    </g>
  </Svg>
)

const Permalink = styled.span`
  display: none;
  position: absolute;
  g {
    fill: ${colors.gray};
    stroke: ${colors.gray};
  }
  path:nth-child(2) {
    stroke: ${colors.gray};
  }
`

const AnchorLink = styled.a`
  text-decoration: none;
  color: inherit;

  &:hover {
    text-decoration: none;
    border-bottom: 1px ${colors.gray} dotted;
  }

  @media (hover: hover) and (pointer: fine) {
    &:hover ~ span {
      display: inline;
    }
  }
`

const extractText = children => {
  if (typeof children === 'string') return children
  if (typeof children === 'number') return String(children)
  if (children == null || typeof children === 'boolean') return ''
  if (Array.isArray(children)) return children.map(extractText).join('')
  return ''
}

export const withSlug = Component => {
  const SlugWrapper = ({ children, slug, ...props }) => {
    if (slug === false) {
      return createElement(Component, props, children)
    }

    const text = extractText(children).trim()

    if (!text) {
      return createElement(Component, props, children)
    }

    const { id = slugger(text), ...rest } = props

    return (
      <Component id={id} {...rest}>
        <AnchorLink href={`#${id}`}>{children}</AnchorLink>
        <Permalink>
          <PermalinkIcon />
        </Permalink>
      </Component>
    )
  }

  return SlugWrapper
}
