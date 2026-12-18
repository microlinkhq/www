import React from 'react'

import { ChangelogTag } from 'components/patterns/ChangelogTag'
import { changelogBannerScope } from 'helpers/parse-latest-changelog-entry'

import ToolbarDesktopGroupedPanel from './ToolbarDesktopGroupedPanel'
import ToolbarDesktopPanelFooter from './ToolbarDesktopPanelFooter'

const CHANGELOG_PAGE = { label: 'Changelog', href: '/changelog' }

const toChangelogLabel = ({ tag, product }) => {
  const scope = changelogBannerScope(product)
  return (
    <>
      {tag && <ChangelogTag>{tag}</ChangelogTag>}
      {scope && ` ${scope}:`}
    </>
  )
}

const toChangelogEntry = ({ tag, product, href, description }) => ({
  label: toChangelogLabel({ tag, product }),
  description,
  href,
  eventName: `Changelog: ${product}`
})

const ToolbarDesktopProductsPanel = ({
  section,
  latestChangelogEntry,
  onItemClick
}) => (
  <>
    <ToolbarDesktopGroupedPanel section={section} onItemClick={onItemClick} />
    {latestChangelogEntry && (
      <ToolbarDesktopPanelFooter
        entry={toChangelogEntry(latestChangelogEntry)}
        page={CHANGELOG_PAGE}
        onItemClick={onItemClick}
      />
    )}
  </>
)

export default ToolbarDesktopProductsPanel
