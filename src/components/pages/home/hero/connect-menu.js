import {
  AGENT_SETUP_PROMPT,
  CODEX_INSTALL_COMMAND,
  MCP_CONFIG_JSON,
  MCP_INSTALL_COMMAND
} from 'helpers/agent-setup'
import { trackEvent } from 'helpers/gtag'
import { unavatarDomainUrl } from 'helpers/unavatar'
import { visuallyHiddenCss } from 'helpers/visually-hidden'
import { focusRing } from 'components/elements/field-chrome'
import { colors, shadows, space, theme, transition } from 'theme'
import React, { useCallback, useEffect, useRef, useState } from 'react'
import {
  Check as CheckIcon,
  ChevronDown,
  Copy as CopyIcon,
  CopyPlus
} from 'lucide-react'
import styled, { keyframes } from 'styled-components'

const COPIED_FEEDBACK_MS = 1500
const TRIGGER_LOGO_SIZE = 26
const ITEM_LOGO_SIZE = 32
const ICON_SIZE = 16
const LOGO_OVERLAP = '-6px'
const MENU_WIDTH = '300px'
const MENU_OFFSET = space[2]

export const AGENT_CLIENTS = [
  {
    id: 'chatgpt',
    label: 'ChatGPT',
    domain: 'chatgpt.com',
    copy: CODEX_INSTALL_COMMAND,
    copies: 'the Codex install command',
    hint: 'Codex command'
  },
  {
    id: 'claude',
    label: 'Claude',
    domain: 'claude.ai',
    copy: MCP_INSTALL_COMMAND,
    copies: 'the Claude Code install command',
    hint: 'Claude Code command'
  },
  {
    id: 'cursor',
    label: 'Cursor',
    domain: 'cursor.com',
    copy: MCP_CONFIG_JSON,
    copies: 'the MCP config for .cursor/mcp.json',
    hint: '.cursor/mcp.json config'
  }
]

export const SETUP_FOR_AGENTS = {
  id: 'agents',
  label: 'Setup for agents',
  copy: AGENT_SETUP_PROMPT,
  copies: 'a setup prompt for any AI agent',
  hint: 'Prompt for any agent'
}

const MENU_ITEMS = [...AGENT_CLIENTS, SETUP_FOR_AGENTS]

const MENU_ID = 'hero-connect-menu'

const popIn = keyframes`
  from { opacity: 0; transform: translate(-50%, -4px) scale(0.97) }
  to { opacity: 1; transform: translate(-50%, 0) scale(1) }
`

const Root = styled.div`
  ${theme({ position: 'relative', display: 'inline-flex' })};
`

const Trigger = styled.button`
  cursor: pointer;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
  transition: background ${transition.short}, box-shadow ${transition.short};
  ${theme({
    display: 'inline-flex',
    alignItems: 'center',
    gap: 2,
    py: '11px',
    pl: '11px',
    pr: 3,
    bg: 'black05',
    color: 'black',
    border: 0,
    borderRadius: 3,
    fontFamily: 'sans',
    fontSize: 1,
    fontWeight: 'regular',
    whiteSpace: 'nowrap'
  })};

  @media (hover: hover) and (pointer: fine) {
    &:hover {
      ${theme({ bg: 'black10', color: 'black' })};
    }
  }

  &[aria-expanded='true'] {
    ${theme({ bg: 'black10', color: 'black' })};
  }

  &:focus-visible {
    outline: none;
    box-shadow: ${focusRing(colors.link)};
  }
`

const LogoStack = styled.span`
  ${theme({ display: 'inline-flex', alignItems: 'center' })};

  & > img + img {
    margin-left: ${LOGO_OVERLAP};
  }
`

const Logo = styled.img`
  ${theme({
    display: 'block',
    flex: 'none',
    bg: 'white',
    borderRadius: '50%'
  })};
  object-fit: cover;
  box-shadow: 0 0 0 2px ${colors.white};
`

const Chevron = styled(ChevronDown)`
  ${theme({ color: 'black50' })};
  transition: transform ${transition.short};

  [aria-expanded='true'] > & {
    transform: rotate(180deg);
  }
`

const Menu = styled.div`
  ${theme({
    position: 'absolute',
    top: '100%',
    left: '50%',
    zIndex: 3,
    width: MENU_WIDTH,
    mt: MENU_OFFSET,
    p: 2,
    bg: 'white',
    border: 1,
    borderColor: 'black05',
    borderRadius: 4,
    textAlign: 'left'
  })};
  box-shadow: ${shadows[4]};
  transform: translateX(-50%);
  transform-origin: top center;

  @media (prefers-reduced-motion: no-preference) {
    animation: ${popIn} 160ms cubic-bezier(0.23, 1, 0.32, 1);
  }
`

const Item = styled.button`
  cursor: pointer;
  touch-action: manipulation;
  transition: background ${transition.short};
  ${theme({
    display: 'flex',
    alignItems: 'center',
    gap: 3,
    width: '100%',
    py: 2,
    px: 2,
    bg: 'transparent',
    color: 'black',
    border: 0,
    borderRadius: 3,
    fontFamily: 'sans',
    fontSize: 1,
    fontWeight: 'regular',
    textAlign: 'left'
  })};

  &:hover,
  &:focus-visible {
    outline: none;
    ${theme({ bg: 'gray1', color: 'black' })};
  }

  &[data-copied='true'],
  &[data-copied='true']:hover,
  &[data-copied='true']:focus-visible {
    ${theme({ color: 'green8' })};
  }
`

const ItemLabel = styled.span`
  ${theme({ display: 'flex', flexDirection: 'column', flex: 1, minWidth: 0 })};
`

const ItemHint = styled.span`
  ${theme({ fontSize: 0, color: 'black50', whiteSpace: 'nowrap' })};

  [data-copied='true'] & {
    ${theme({ color: 'green8' })};
  }
`

const ItemAction = styled.span`
  ${theme({ display: 'inline-flex', color: 'black40' })};

  [data-copied='true'] > & {
    ${theme({ color: 'green8' })};
  }
`

const SetupIcon = styled.span`
  ${theme({
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    flex: 'none',
    width: `${ITEM_LOGO_SIZE}px`,
    color: 'black70'
  })};
`

const ClientLogo = ({ domain, size }) => (
  <Logo
    alt=''
    width={size}
    height={size}
    decoding='async'
    src={unavatarDomainUrl(domain)}
  />
)

const MOVES = {
  ArrowDown: (index, count) => (index + 1) % count,
  ArrowUp: (index, count) => (index - 1 + count) % count,
  Home: () => 0,
  End: (index, count) => count - 1
}

const useCopied = () => {
  const [copied, setCopied] = useState(null)
  const timer = useRef(null)

  useEffect(() => () => clearTimeout(timer.current), [])

  const copy = item => {
    if (typeof navigator === 'undefined' || !navigator.clipboard) return
    navigator.clipboard
      .writeText(item.copy)
      .then(() => {
        trackEvent('hero connect agent', { client: item.id })
        setCopied(item.id)
        clearTimeout(timer.current)
        timer.current = setTimeout(() => setCopied(null), COPIED_FEEDBACK_MS)
      })
      .catch(() => {})
  }

  return [copied, copy]
}

const useDismiss = ({ open, rootRef, close }) => {
  useEffect(() => {
    if (!open) return undefined
    const onPointerDown = event => {
      if (!rootRef.current?.contains(event.target)) close({ restore: false })
    }
    document.addEventListener('mousedown', onPointerDown)
    return () => document.removeEventListener('mousedown', onPointerDown)
  }, [open, rootRef, close])
}

export const ConnectMenu = () => {
  const [open, setOpen] = useState(false)
  const [copied, copy] = useCopied()
  const rootRef = useRef(null)
  const triggerRef = useRef(null)
  const menuRef = useRef(null)

  const items = () =>
    Array.from(menuRef.current?.querySelectorAll('[role="menuitem"]') || [])

  const close = useCallback(
    ({ restore }) => {
      setOpen(false)
      if (restore) triggerRef.current?.focus()
    },
    [setOpen, triggerRef]
  )

  useDismiss({ open, rootRef, close })

  useEffect(() => {
    if (open) items()[0]?.focus()
  }, [open])

  const onMenuKeyDown = event => {
    if (event.key === 'Escape') {
      event.preventDefault()
      close({ restore: true })
      return
    }
    if (event.key === 'Tab') {
      close({ restore: false })
      return
    }
    const move = MOVES[event.key]
    if (!move) return
    event.preventDefault()
    const list = items()
    const index = list.indexOf(document.activeElement)
    list[move(Math.max(index, 0), list.length)]?.focus()
  }

  const onTriggerKeyDown = event => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      setOpen(true)
    }
  }

  const copiedItem = MENU_ITEMS.find(item => item.id === copied)

  return (
    <Root ref={rootRef}>
      <Trigger
        ref={triggerRef}
        type='button'
        aria-haspopup='menu'
        aria-expanded={open}
        aria-controls={open ? MENU_ID : undefined}
        onClick={() => setOpen(value => !value)}
        onKeyDown={onTriggerKeyDown}
      >
        <LogoStack aria-hidden='true'>
          {AGENT_CLIENTS.map(client => (
            <ClientLogo
              key={client.id}
              domain={client.domain}
              size={TRIGGER_LOGO_SIZE}
            />
          ))}
        </LogoStack>
        Connect Microlink
        <Chevron size={ICON_SIZE} aria-hidden='true' />
      </Trigger>
      {open && (
        <Menu
          ref={menuRef}
          id={MENU_ID}
          role='menu'
          aria-label='Connect Microlink to your agent'
          onKeyDown={onMenuKeyDown}
        >
          {MENU_ITEMS.map(item => {
            const isCopied = copied === item.id
            return (
              <Item
                key={item.id}
                type='button'
                role='menuitem'
                tabIndex={-1}
                data-copied={isCopied}
                aria-label={`${item.label}: copy ${item.copies}`}
                onClick={() => copy(item)}
              >
                {item.domain
                  ? (
                    <ClientLogo domain={item.domain} size={ITEM_LOGO_SIZE} />
                    )
                  : (
                    <SetupIcon aria-hidden='true'>
                      <CopyPlus size={ICON_SIZE + 4} />
                    </SetupIcon>
                    )}
                <ItemLabel>
                  {item.label}
                  <ItemHint>{isCopied ? 'Copied' : item.hint}</ItemHint>
                </ItemLabel>
                <ItemAction aria-hidden='true'>
                  {isCopied
                    ? (
                      <CheckIcon size={ICON_SIZE} />
                      )
                    : (
                      <CopyIcon size={ICON_SIZE} />
                      )}
                </ItemAction>
              </Item>
            )
          })}
        </Menu>
      )}
      <span aria-live='polite' css={visuallyHiddenCss}>
        {copiedItem ? `Copied ${copiedItem.copies}` : ''}
      </span>
    </Root>
  )
}
