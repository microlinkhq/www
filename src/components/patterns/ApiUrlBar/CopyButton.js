import React from 'react'
import styled from 'styled-components'
import { borders, colors, radii, theme, transition } from 'theme'
import { fadeInDown } from 'components/keyframes'
import { useCopiedFlag } from 'components/hook/use-copied-flag'
import { whenCopied } from 'helpers/copy-text'

const CopyTrigger = styled('button')`
  ${theme({
    bg: 'transparent',
    p: 1,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    color: 'black60'
  })};
  border: none;
  cursor: pointer;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
  transition: color ${transition.short};

  &:hover {
    color: ${colors.black};
  }

  @media (prefers-reduced-motion: no-preference) {
    transition: color ${transition.short}, transform ${transition.short};

    &:active {
      transform: scale(0.97);
    }
  }

  &:focus-visible {
    outline: ${borders[2]} ${colors.black40};
    outline-offset: ${radii[2]};
    border-radius: ${radii[2]};
  }

  svg.icon-check {
    animation: ${fadeInDown} 0.2s ease both;
    color: ${colors.green5};
  }
`

export const CopyButton = ({ text, label = 'Copy API URL' }) => {
  const [isCopied, markCopied] = useCopiedFlag()

  return (
    <CopyTrigger
      type='button'
      onClick={() => whenCopied(text, markCopied)}
      aria-label={isCopied ? 'Copied!' : label}
    >
      {isCopied
        ? (
          <svg
            className='icon-check'
            width='16'
            height='16'
            viewBox='0 0 16 16'
            fill='none'
            aria-hidden='true'
          >
            <path
              d='M3 8l3.5 3.5L13 4.5'
              stroke='currentColor'
              strokeWidth='1.8'
              strokeLinecap='round'
              strokeLinejoin='round'
            />
          </svg>
          )
        : (
          <svg
            width='16'
            height='16'
            viewBox='0 0 16 16'
            fill='currentColor'
            aria-hidden='true'
          >
            <path
              fillRule='evenodd'
              d='M5.75 1a.75.75 0 00-.75.75v3c0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75v-3a.75.75 0 00-.75-.75h-4.5zm.75 3V2.5h3V4h-3zm-2.874-.467a.75.75 0 00-.752-1.298A1.75 1.75 0 002 3.75v9.5c0 .966.784 1.75 1.75 1.75h8.5A1.75 1.75 0 0014 13.25v-9.5a1.75 1.75 0 00-.874-1.515.75.75 0 10-.752 1.298.25.25 0 01.126.217v9.5a.25.25 0 01-.25.25h-8.5a.25.25 0 01-.25-.25v-9.5a.25.25 0 01.126-.217z'
            />
          </svg>
          )}
    </CopyTrigger>
  )
}
