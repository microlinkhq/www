import React from 'react'
import { theme } from 'theme'
import Box from 'components/elements/Box'
import { useClipboard } from 'components/hook/use-clipboard'
import { brandNameOf, isPresent } from 'helpers/design-md-tokens'
import { BrandSections } from 'components/pages/design-md/brand-sections'
import { COMPONENT_NAMES } from 'components/pages/design-md/components'
import { copiedToast } from 'components/pages/design-md/copy'

const BRAND_GROUPS = ['logo', 'colors', 'typography', 'components', 'layout']

const hasValue = value =>
  typeof value === 'object' && value !== null
    ? Object.values(value).some(hasValue)
    : isPresent(value) && value !== false

const hasComponents = components =>
  COMPONENT_NAMES.some(name => components?.[name])

const groupPresent = (brand, group) =>
  group === 'components'
    ? hasComponents(brand?.components)
    : hasValue(brand?.[group])

export const hasBrand = brand =>
  BRAND_GROUPS.some(group => groupPresent(brand, group))

export const brandNameFor = url => {
  try {
    return brandNameOf(url)
  } catch {
    return ''
  }
}

export const BrandOutput = ({ brand, url, maxHeight }) => {
  const [ClipboardComponent, toClipboard] = useClipboard()
  return (
    <Box
      css={theme({
        maxHeight,
        overflow: 'auto',
        px: [3, 4],
        textAlign: 'left'
      })}
    >
      <BrandSections
        brand={brand}
        name={brandNameFor(url)}
        onCopy={copiedToast(toClipboard)}
        groups={BRAND_GROUPS.filter(group => groupPresent(brand, group))}
      />
      <ClipboardComponent />
    </Box>
  )
}
