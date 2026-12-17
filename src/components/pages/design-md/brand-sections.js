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

export const BrandSections = ({ brand, name, onCopy }) => {
  const fonts = useMemo(() => fontsOf(brand.typography), [brand.typography])
  const fontStatus = useBrandFonts(fonts)
  return (
    <CopyProvider value={onCopy}>
      <Box css={theme({ minWidth: 0, '& > section:first-of-type': { pt: 0 } })}>
        <Logo brand={brand} />
        <Colors brand={brand} />
        <Typography brand={brand} name={name} fontStatus={fontStatus} />
        <Components brand={brand} />
        <Layout brand={brand} />
      </Box>
    </CopyProvider>
  )
}
