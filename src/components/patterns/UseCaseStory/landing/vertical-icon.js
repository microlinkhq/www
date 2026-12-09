import { theme } from 'theme'
import React from 'react'
import { Code, Search, Share2 } from 'lucide-react'

import Flex from 'components/elements/Flex'
import { Camera } from 'components/icons/Camera'
import { Globe } from 'components/icons/Globe'
import { Markdown } from 'components/icons/Markdown'
import { PDF } from 'components/icons/PDF'
import { ShieldUser } from 'components/icons/ShieldUser'

export const VERTICAL_ICONS = {
  camera: Camera,
  code: Code,
  globe: Globe,
  markdown: Markdown,
  pdf: PDF,
  search: Search,
  share: Share2,
  shield: ShieldUser
}

export const VerticalIconTile = ({ vertical, size = 40, ...props }) => {
  const Icon = VERTICAL_ICONS[vertical.icon] || Globe
  const glyph = Math.round(size * 0.5)

  return (
    <Flex
      aria-hidden='true'
      css={theme({
        width: `${size}px`,
        height: `${size}px`,
        borderRadius: 2,
        bg: vertical.iconBg,
        color: 'white',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0
      })}
      {...props}
    >
      <Icon width={glyph} height={glyph} aria-hidden='true' />
    </Flex>
  )
}
