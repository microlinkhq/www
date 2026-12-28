import React from 'react'
import { useLocation } from '@gatsbyjs/reach-router'
import { theme } from 'theme'

import Flex from 'components/elements/Flex'
import { SegmentedLinks } from 'components/elements/SegmentedControl/SegmentedControl'
import { currentVariantOf, variantsOf } from 'helpers/tool-variants'

export const ToolVariants = () => {
  const { pathname } = useLocation()
  const variants = variantsOf(pathname)
  if (variants.length === 0) return null

  return (
    <Flex
      css={theme({
        justifyContent: 'center',
        width: '100%',
        minWidth: 0,
        pt: [3, 3, 4, 4],
        px: 3
      })}
    >
      <SegmentedLinks
        label='Versions of this tool'
        eventLocation='Tool Variants'
        options={variants}
        value={currentVariantOf(pathname)}
      />
    </Flex>
  )
}
