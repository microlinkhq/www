import React, { useMemo } from 'react'
import { theme } from 'theme'
import Box from 'components/elements/Box'
import { fontsOf } from 'helpers/design-md-tokens'
import { Colors } from './colors'
import { Components } from './components'
import { CopyProvider } from './copy'
import { Layout } from './layout'
import { Logo } from './logo'
import { Typography } from './typography'
import { useBrandFonts } from './use-brand-fonts'

const SECTIONS = [
  ['logo', Logo],
  ['colors', Colors],
  ['typography', Typography],
  ['components', Components],
  ['layout', Layout]
]

const ALL_GROUPS = SECTIONS.map(([group]) => group)

export const BrandSections = ({ brand, name, onCopy, groups = ALL_GROUPS }) => {
  const fonts = useMemo(() => fontsOf(brand.typography), [brand.typography])
  const fontStatus = useBrandFonts(fonts)
  return (
    <CopyProvider value={onCopy}>
      <Box css={theme({ minWidth: 0, '& > section:first-of-type': { pt: 0 } })}>
        {SECTIONS.map(([group, Section]) =>
          groups.includes(group)
            ? (
              <Section
                key={group}
                brand={brand}
                name={name}
                fontStatus={fontStatus}
              />
              )
            : null
        )}
      </Box>
    </CopyProvider>
  )
}
