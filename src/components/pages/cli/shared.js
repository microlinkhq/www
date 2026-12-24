import React from 'react'
import { css, keyframes } from 'styled-components'
import { Code, LogIn, Monitor } from 'lucide-react'

import { Terminal as TerminalPromptIcon } from 'components/icons/Terminal'
import { SEARCH_LAYOUT_WIDE_MAX_WIDTH } from 'components/pages/search'
import pkg from '../../../../node_modules/microlink.io/package.json'
import { colors, speed, transition } from 'theme'

export const CLI_VERSION = pkg.version
export const ACCENT = 'red6'
export const CLI_COMMAND = 'microlink'
export const MIN_TERMINAL_COLS = 96

export const isCompactCli = () =>
  typeof window !== 'undefined' &&
  (window.matchMedia('(pointer: coarse)').matches ||
    window.matchMedia('(max-width: 768px)').matches)
export const ATTRACT_COMMANDS = [
  ['metadata', 'news.ycombinator.com/'],
  ['screenshot', 'stripe.com'],
  ['markdown', 'motherfuckingwebsite.com']
]
export const INSTALL_SNIPPET = 'npm install -g microlink.io'

export const HERO_LAYOUT_MAX_WIDTH = [
  '100%',
  '100%',
  '100%',
  SEARCH_LAYOUT_WIDE_MAX_WIDTH
]

const TOUCH_PAN = {
  touchAction: 'manipulation',
  overscrollBehavior: 'contain',
  '-webkit-overflow-scrolling': 'touch'
}

export const XTERM_SURFACE_CSS = {
  display: 'flex',
  flexDirection: 'column',
  overflowX: 'auto',
  overflowY: 'hidden',
  ...TOUCH_PAN,
  '& [data-cli-pin]': {
    flexShrink: 0,
    bg: 'black',
    color: 'white',
    fontFamily: 'mono',
    lineHeight: 1.2,
    whiteSpace: 'pre',
    cursor: 'text'
  },
  '& [data-cli-pin="command"]': {
    display: 'flex',
    alignItems: 'center',
    gap: 2,
    width: '100%',
    overflow: 'hidden',
    maxHeight: '3em',
    opacity: 1,
    '@media (prefers-reduced-motion: no-preference)': {
      transition: `opacity ${transition.short}`
    },
    '&[data-stuck="true"]': {
      overflow: 'visible',
      pb: 2,
      mb: 2,
      position: 'relative',
      '&::after': {
        content: '""',
        position: 'absolute',
        left: 'calc(-1 * var(--cli-bleed, 0px))',
        right: 'calc(-1 * var(--cli-bleed, 0px))',
        bottom: 0,
        borderBottom: 1,
        borderBottomColor: 'white10'
      }
    },
    '&[data-collapsed="true"]': {
      maxHeight: '0px',
      opacity: 0,
      pb: 0,
      mb: 0,
      pointerEvents: 'none'
    },
    '& [data-cli-cmd]': {
      flex: '0 1 auto',
      minWidth: 0,
      overflow: 'hidden',
      whiteSpace: 'pre-wrap',
      overflowWrap: 'anywhere'
    },
    '& [data-cli-actions]': {
      display: 'inline-flex',
      alignItems: 'center',
      flexShrink: 0,
      gap: 1
    },
    '& [data-cli-action]': {
      position: 'relative',
      display: 'inline-grid',
      alignItems: 'center',
      justifyItems: 'center',
      appearance: 'none',
      background: 'transparent',
      border: 0,
      color: 'white40',
      cursor: 'pointer',
      p: 0,
      width: '1.2em',
      height: '1.2em',
      '@media (hover: hover) and (pointer: fine)': {
        '&:hover': { color: 'white' }
      },
      '&[data-copied="true"]': { color: 'green5' },
      '&:focus-visible': {
        outline: '2px solid',
        outlineColor: 'link',
        outlineOffset: '2px'
      },
      '&::after': {
        content: '""',
        position: 'absolute',
        inset: ['-12px', '-4px', '-4px', '-4px']
      },
      '& [data-cli-icon]': {
        display: 'flex',
        '& svg': {
          display: 'block',
          width: '1em',
          height: '1em'
        }
      },
      '@media (prefers-reduced-motion: no-preference)': {
        transition: `color ${transition.short}`,
        '&:active': { transform: 'scale(0.97)' }
      }
    }
  },
  '& [data-cli-pin="command"][data-stuck="true"] ~ [data-cli-pin="prompt"]': {
    pt: 2
  },
  '& [data-cli-pin="prompt"]': {
    pb: 'max(8px, env(safe-area-inset-bottom))',
    '&::after': {
      content: '""',
      display: 'inline-block',
      width: '1px',
      height: '1lh',
      bg: 'secondary',
      verticalAlign: 'bottom'
    }
  },
  '& [data-cli-host]': {
    flex: 1,
    minHeight: 0,
    width: 'max-content',
    minWidth: '100%',
    position: 'relative',
    overflow: 'hidden'
  },
  '& .xterm': {
    height: '100%',
    width: 'max-content',
    minWidth: '100%'
  },
  '& .xterm span': {
    padding: 0
  },
  '& .xterm-rows > div > span': {
    padding: 0
  },
  '& .xterm-viewport': {
    overflowY: 'auto',
    overflowX: 'hidden',
    bg: 'black',
    ...TOUCH_PAN
  },
  '& .xterm-screen': {
    touchAction: 'manipulation'
  }
}

const promptCaretBlink = keyframes`
  50% {
    opacity: 0;
  }
`

export const XTERM_PROMPT_CARET_CSS = css`
  [data-cli-action] {
    --icon-swap-start-scale: 0.95;
    --icon-swap-dur: ${speed.quickly}ms;
    --icon-swap-ease: cubic-bezier(0.77, 0, 0.175, 1);
  }

  [data-cli-action][data-state='a'] {
    --icon-swap-dur: 100ms;
  }

  @media (prefers-reduced-motion: no-preference) {
    [data-cli-pin='prompt']::after {
      animation: ${promptCaretBlink} 1s step-end infinite;
    }
  }
`

const FEATURE_ICON_SIZE = 20

const featureIconProps = {
  size: FEATURE_ICON_SIZE,
  strokeWidth: 2.25,
  color: colors.red7
}

export const HERO_FEATURES = [
  {
    title: 'Every product',
    description:
      'Pass a URL for metadata, or a subcommand like markdown, screenshot, pdf, or search.',
    icon: (
      <TerminalPromptIcon
        width={FEATURE_ICON_SIZE}
        height={FEATURE_ICON_SIZE}
        color={colors.red7}
        aria-hidden='true'
      />
    )
  },
  {
    title: 'Pretty JSON',
    description:
      'Objects pretty-print as JSON. Add --trace to inspect the request and response.',
    icon: <Code {...featureIconProps} aria-hidden='true' />
  },
  {
    title: 'Login once',
    description: 'Run microlink login to save an API key from your account.',
    icon: <LogIn {...featureIconProps} aria-hidden='true' />
  },
  {
    title: 'Terminal previews',
    description:
      'Pretty output includes cache status, fetch mode, and request timing.',
    icon: <Monitor {...featureIconProps} aria-hidden='true' />
  }
]
