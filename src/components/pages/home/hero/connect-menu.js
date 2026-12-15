import { whenCopied } from 'helpers/copy-text'
import { trackEvent } from 'helpers/gtag'
import { unavatarDomainUrl } from 'helpers/unavatar'
import { visuallyHiddenCss } from 'helpers/visually-hidden'
import { SegmentedTabs } from 'components/elements/SegmentedControl/SegmentedControl'
import React, { useCallback, useEffect, useRef, useState } from 'react'
import {
  ArrowUpRight,
  Check as CheckIcon,
  Copy as CopyIcon,
  MessageCircle,
  SquareTerminal
} from 'lucide-react'

import {
  Chevron,
  Footer,
  Logo,
  LogoStack,
  Popover,
  Root,
  Row,
  RowAction,
  RowDescription,
  RowText,
  TabsSlot,
  Trigger
} from './connect-menu-chrome'
import { CONNECT_GROUPS, TRIGGER_LOGOS, isExternal } from './connect-options'

const COPIED_FEEDBACK_MS = 1500
const TRIGGER_LOGO_SIZE = 26
const ROW_LOGO_SIZE = 36
const ICON_SIZE = 16

const POPOVER_ID = 'hero-connect-popover'
const TAB_ID_PREFIX = 'hero-connect-tab'
const PANEL_ID = 'hero-connect-panel'

const GROUP_ICONS = { coding: SquareTerminal, chat: MessageCircle }

const TAB_OPTIONS = CONNECT_GROUPS.map(({ value, label }) => {
  const Icon = GROUP_ICONS[value]
  return {
    value,
    label,
    icon: <Icon size={ICON_SIZE} aria-hidden='true' />
  }
})

export const hideFailedLogo = event => {
  event.currentTarget.dataset.failed = 'true'
}

export const logoSrc = (logo, domain) => logo || unavatarDomainUrl(domain)

const ClientLogo = ({ domain, logo, size }) => (
  <Logo
    alt=''
    width={size}
    height={size}
    decoding='async'
    src={logoSrc(logo, domain)}
    onError={hideFailedLogo}
  />
)

const linkProps = href =>
  isExternal(href)
    ? { as: 'a', href, target: '_blank', rel: 'noopener noreferrer' }
    : { as: 'a', href }

const useCopied = () => {
  const [copied, setCopied] = useState(null)
  const timer = useRef(null)

  useEffect(() => () => clearTimeout(timer.current), [])

  const copy = item => {
    whenCopied(item.copy, () => {
      trackEvent('hero connect agent', { client: item.id, action: 'copy' })
      setCopied(item.id)
      clearTimeout(timer.current)
      timer.current = setTimeout(() => setCopied(null), COPIED_FEEDBACK_MS)
    })
  }

  return [copied, copy]
}

const useDismiss = ({ open, rootRef, close }) => {
  useEffect(() => {
    if (!listenWhileOpen(open)) return undefined
    const onPointerDown = event => {
      const action = outsideClose(rootRef.current?.contains(event.target))
      if (action) close(action)
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [open, rootRef, close])
}

const trackOpen = item =>
  trackEvent('hero connect agent', { client: item.id, action: 'open' })

export const ClientRow = ({ client, copied, copy }) => {
  const isCopied = copied === client.id
  if (client.href) {
    return (
      <Row
        {...linkProps(client.href)}
        data-desktop-only={client.desktopOnly}
        aria-label={`${client.label}: ${client.description}`}
        onClick={() => trackOpen(client)}
      >
        <ClientLogo
          domain={client.domain}
          logo={client.logo}
          size={ROW_LOGO_SIZE}
        />
        <RowText>
          {client.label}
          <RowDescription>{client.description}</RowDescription>
        </RowText>
        <RowAction aria-hidden='true'>
          {client.action}
          <ArrowUpRight size={ICON_SIZE} />
        </RowAction>
      </Row>
    )
  }
  return (
    <Row
      type='button'
      data-copied={isCopied}
      aria-label={`${client.label}: copy ${client.copies}`}
      onClick={() => copy(client)}
    >
      <ClientLogo
        domain={client.domain}
        logo={client.logo}
        size={ROW_LOGO_SIZE}
      />
      <RowText>
        {client.label}
        <RowDescription>{client.description}</RowDescription>
      </RowText>
      <RowAction aria-hidden='true'>
        {isCopied ? 'Copied' : 'Copy'}
        {isCopied
          ? (
            <CheckIcon size={ICON_SIZE} />
            )
          : (
            <CopyIcon size={ICON_SIZE} />
            )}
      </RowAction>
    </Row>
  )
}

export const GroupFooter = ({ footer, copied, copy }) => {
  if (footer.href) {
    return (
      <Footer {...linkProps(footer.href)} onClick={() => trackOpen(footer)}>
        {footer.label}
        <ArrowUpRight size={ICON_SIZE} aria-hidden='true' />
      </Footer>
    )
  }
  const isCopied = copied === footer.id
  return (
    <Footer
      type='button'
      data-copied={isCopied}
      aria-label={`${footer.label}: copy ${footer.copies}`}
      onClick={() => copy(footer)}
    >
      {isCopied
        ? (
          <CheckIcon size={ICON_SIZE} aria-hidden='true' />
          )
        : (
          <CopyIcon size={ICON_SIZE} aria-hidden='true' />
          )}
      {isCopied ? 'Copied' : footer.label}
    </Footer>
  )
}

export const listenWhileOpen = open => Boolean(open)

export const outsideClose = inside => (inside ? null : { restore: false })

export const escapeClose = (key, open) =>
  key === 'Escape' && open ? { restore: true } : null

const isCopyFallback = target =>
  typeof target.getAttribute === 'function' &&
  target.getAttribute('data-copy-fallback') != null

export const blurClose = ({ open, target, contains }) => {
  if (!open || target == null) return null
  if (isCopyFallback(target)) return null
  if (contains(target)) return null
  return { restore: false }
}

export const focusesTrigger = restore => Boolean(restore)

export const keepFocus = event => event.preventDefault()

export const toggleMenu = (open, { close, setOpen }) =>
  open ? close({ restore: true }) : setOpen(true)

const PRIMARY_BUTTON = 0

const isTouchTap = event =>
  (event.pointerType === 'touch' || event.pointerType === 'pen') &&
  event.button === PRIMARY_BUTTON

const isPointerClick = event => event.detail > 0

const isInside = (box, event) =>
  event.clientX >= box.left &&
  event.clientX <= box.right &&
  event.clientY >= box.top &&
  event.clientY <= box.bottom

const releasedOnPressedArea = (gesture, event) =>
  gesture.pressBox != null && isInside(gesture.pressBox, event)

export const tapToggleHandlers = (gesture, toggle) => ({
  onPointerDown: event => {
    gesture.tapped = false
    gesture.pressBox = event.currentTarget.getBoundingClientRect()
  },
  onPointerUp: event => {
    if (!isTouchTap(event)) return
    gesture.tapped = true
    if (releasedOnPressedArea(gesture, event)) toggle()
  },
  onClick: event => {
    const followsTap = gesture.tapped && isPointerClick(event)
    gesture.tapped = false
    if (!followsTap) toggle()
  }
})

const useTapToggle = toggle =>
  tapToggleHandlers(useRef({ tapped: false, pressBox: null }).current, toggle)

export const focusesPanel = open => Boolean(open)

export const popoverControl = open => (open ? POPOVER_ID : undefined)

export const copiedAnnouncement = copied => {
  const items = CONNECT_GROUPS.flatMap(group => [
    ...group.clients,
    group.footer
  ])
  const item = items.find(entry => entry.id === copied)
  return item ? `Copied ${item.copies}` : ''
}

export const ConnectMenu = () => {
  const [open, setOpen] = useState(false)
  const [groupValue, setGroupValue] = useState(CONNECT_GROUPS[0].value)
  const [copied, copy] = useCopied()
  const rootRef = useRef(null)
  const triggerRef = useRef(null)
  const popoverRef = useRef(null)

  const close = useCallback(
    ({ restore }) => {
      setOpen(false)
      if (focusesTrigger(restore)) triggerRef.current?.focus()
    },
    [setOpen, triggerRef]
  )

  useDismiss({ open, rootRef, close })

  const tapToggle = useTapToggle(() => toggleMenu(open, { close, setOpen }))

  useEffect(() => {
    if (focusesPanel(open)) {
      popoverRef.current?.querySelector('[aria-selected="true"]')?.focus()
    }
  }, [open])

  const onKeyDown = event => {
    const action = escapeClose(event.key, open)
    if (!action) return
    event.preventDefault()
    close(action)
  }

  const onBlur = event => {
    const action = blurClose({
      open,
      target: event.relatedTarget,
      contains: node => Boolean(rootRef.current?.contains(node))
    })
    if (action) close(action)
  }

  const group = CONNECT_GROUPS.find(entry => entry.value === groupValue)

  return (
    <Root ref={rootRef} onKeyDown={onKeyDown} onBlur={onBlur}>
      <Trigger
        ref={triggerRef}
        type='button'
        aria-haspopup='dialog'
        aria-expanded={open}
        aria-controls={popoverControl(open)}
        onMouseDown={keepFocus}
        {...tapToggle}
      >
        <LogoStack aria-hidden='true'>
          {TRIGGER_LOGOS.map(domain => (
            <ClientLogo key={domain} domain={domain} size={TRIGGER_LOGO_SIZE} />
          ))}
        </LogoStack>
        Connect Microlink
        <Chevron size={ICON_SIZE} aria-hidden='true' />
      </Trigger>
      {open && (
        <Popover
          ref={popoverRef}
          id={POPOVER_ID}
          role='dialog'
          aria-label='Connect Microlink to your agent'
        >
          <TabsSlot>
            <SegmentedTabs
              label='Agent type'
              options={TAB_OPTIONS}
              value={groupValue}
              onChange={setGroupValue}
              tabId={value => `${TAB_ID_PREFIX}-${value}`}
              panelId={() => PANEL_ID}
            />
          </TabsSlot>
          <div
            id={PANEL_ID}
            role='tabpanel'
            aria-labelledby={`${TAB_ID_PREFIX}-${groupValue}`}
          >
            {group.clients.map(client => (
              <ClientRow
                key={client.id}
                client={client}
                copied={copied}
                copy={copy}
              />
            ))}
          </div>
          <GroupFooter footer={group.footer} copied={copied} copy={copy} />
        </Popover>
      )}
      <span aria-live='polite' css={visuallyHiddenCss}>
        {copiedAnnouncement(copied)}
      </span>
    </Root>
  )
}
