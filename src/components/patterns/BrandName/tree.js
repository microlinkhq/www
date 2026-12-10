import { Fragment, cloneElement, isValidElement } from 'react'

import Box from 'components/elements/Box'
import Caps from 'components/elements/Caps'
import Flex from 'components/elements/Flex'
import { Link } from 'components/elements/Link'
import Text from 'components/elements/Text'
import ArrowLink from 'components/patterns/ArrowLink'
import Caption from 'components/patterns/Caption/Caption'

import { withBrandLogos } from './index'

const TEXT_COMPONENTS = new Set([
  Fragment,
  Box,
  Caps,
  Flex,
  Link,
  Text,
  ArrowLink,
  Caption
])
const VERBATIM_TAGS = new Set(['code', 'pre', 'kbd', 'samp', 'svg', 'textarea'])

const holdsProse = ({ type, props }) => {
  if (typeof type === 'string') {
    return !VERBATIM_TAGS.has(type) && !VERBATIM_TAGS.has(props.as)
  }
  return TEXT_COMPONENTS.has(type) && !VERBATIM_TAGS.has(props.as)
}

export const withBrandLogosTree = node => {
  if (typeof node === 'string') return withBrandLogos(node)
  if (Array.isArray(node)) return node.map(withBrandLogosTree)
  if (!isValidElement(node) || !holdsProse(node)) return node
  const { children } = node.props
  if (children == null) return node
  return Array.isArray(children)
    ? cloneElement(node, undefined, ...children.map(withBrandLogosTree))
    : cloneElement(node, undefined, withBrandLogosTree(children))
}

export const BrandLogos = ({ children }) => withBrandLogosTree(children)
