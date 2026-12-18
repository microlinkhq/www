import React from 'react'

import { Li } from 'components/markdown'
import { MarkdownLink } from 'components/markdown/MarkdownLink'
import { withBrandLogos } from 'components/patterns/BrandName'
import { CHANGELOG_BRANDS } from 'components/patterns/BrandName/changelog-brands'

import { ChangelogTag } from 'components/patterns/ChangelogTag'
import { ChangelogList, ChangelogMonth } from './timeline'

const withLogos = children =>
  React.Children.map(children, child => withBrandLogos(child, CHANGELOG_BRANDS))

const ChangelogItem = ({ children, ...props }) => (
  <Li {...props}>{withLogos(children)}</Li>
)

const ChangelogLink = ({ children, ...props }) => (
  <MarkdownLink {...props}>{withLogos(children)}</MarkdownLink>
)

export const CHANGELOG_COMPONENTS = {
  a: ChangelogLink,
  h3: ChangelogMonth,
  li: ChangelogItem,
  strong: ChangelogTag,
  ul: ChangelogList
}
