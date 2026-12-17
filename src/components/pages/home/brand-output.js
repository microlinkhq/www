import React from 'react'
import { theme } from 'theme'
import Box from 'components/elements/Box'
import { useClipboard } from 'components/hook/use-clipboard'
import {
  brandNameOf,
  colorTokensOf,
  fontsOf,
  paletteOf,
  typeLevelsOf
} from 'helpers/design-md-tokens'
import { BrandSections } from 'components/pages/design-md/brand-sections'
import { copiedToast } from 'components/pages/design-md/copy'

const LOGO_VARIANTS = ['icon', 'wordmark', 'dark']
const BUTTON_VARIANTS = ['primary', 'secondary']

export const hasBrand = brand =>
  [
    LOGO_VARIANTS.filter(variant => brand?.logo?.[variant]?.url),
    Object.keys(colorTokensOf(brand?.colors)),
    paletteOf(brand?.colors),
    fontsOf(brand?.typography),
    typeLevelsOf(brand?.typography?.scale),
    BUTTON_VARIANTS.filter(variant => brand?.components?.button?.[variant])
  ].some(entries => entries.length > 0)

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
      />
      <ClipboardComponent />
    </Box>
  )
}
