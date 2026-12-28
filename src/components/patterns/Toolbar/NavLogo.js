import React, { createElement } from 'react'
import { Microlink } from 'components/logos'
import { ToolbarNavLink } from './ToolbarLinks'

const MENU_ICON_WIDTH = 18
const LOGO_DRAWN_WIDTH_RATIO = 0.691
const MOBILE_LOGO_SIZE = Math.round(MENU_ICON_WIDTH / LOGO_DRAWN_WIDTH_RATIO)

const NavLogoMobile = props => (
  <ToolbarNavLink
    href='/'
    data-event-location='Toolbar'
    data-event-name='Logo'
    {...props}
  >
    <Microlink
      css={{
        height: MOBILE_LOGO_SIZE,
        width: 'auto'
      }}
    />
  </ToolbarNavLink>
)

const NavLogoDesktop = props => (
  <ToolbarNavLink
    data-event-location='Toolbar'
    data-event-name='Logo'
    href='/'
    css={{
      display: 'flex',
      width: '52px'
    }}
    {...props}
  >
    <Microlink />
  </ToolbarNavLink>
)

export const NavMicrolinkLogo = ({ isMobile, ...props }) =>
  createElement(isMobile ? NavLogoMobile : NavLogoDesktop, {
    forwardedAs: 'div',
    ...props
  })
