import React, { useId, useRef, useState } from 'react'
import { ChevronDown, X } from 'lucide-react'
import styled from 'styled-components'
import { colors, theme } from 'theme'
import { visuallyHiddenCss } from 'helpers/visually-hidden'
import Box from '../Box'
import Text from '../Text'
import { fieldChrome, fieldChromeTokens } from '../field-chrome'
import { Flag } from './Flag'
import { countryName } from './country-name'
import { useCountryList } from './use-country-list'

const DEFAULT_MAX = 5
const ICON_SIZE = 16
const CONTROL_HEIGHT = ['44px', '34px']

const LOAD_FAILED =
  'The country list didn’t load. Check your connection and try again.'

const Field = styled(Box)(
  fieldChromeTokens,
  fieldChrome({
    focus: '&:has([aria-haspopup]:focus-visible, [aria-expanded=true])',
    invalid: "&[aria-invalid='true']",
    disabled: '&[aria-disabled=true]'
  }),
  theme({
    position: 'relative',
    display: 'flex',
    flexWrap: 'wrap',
    gap: 1,
    p: 1,
    textAlign: 'left',
    fontFamily: 'sans',
    fontSize: 1,
    lineHeight: 0
  })
)

const Chosen = styled.ul(
  theme({ display: 'contents', listStyle: 'none', m: 0, p: 0 })
)

const Chip = styled.li(
  theme({
    position: 'relative',
    zIndex: 1,
    display: 'flex',
    alignItems: 'center',
    gap: 2,
    minHeight: CONTROL_HEIGHT,
    minWidth: 0,
    maxWidth: '100%',
    m: 0,
    pl: 2,
    borderRadius: 2,
    bg: 'gray1',
    color: 'black80'
  })
)

const ChipName = styled.span(
  theme({
    minWidth: 0,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap'
  })
)

const focusOutline = {
  '&:focus-visible': {
    outline: `2px solid ${colors.link}`,
    outlineOffset: '-2px'
  }
}

const RemoveButton = styled.button(
  theme({
    display: 'flex',
    flexShrink: 0,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'stretch',
    width: ['44px', '30px'],
    ml: '-4px',
    p: 0,
    border: 0,
    borderRadius: 2,
    bg: 'transparent',
    color: 'black60',
    cursor: 'pointer',
    touchAction: 'manipulation'
  }),
  { '&:hover': { color: colors.black } },
  focusOutline
)

const Trigger = styled.button(
  theme({
    display: 'flex',
    flex: '1 1 160px',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 2,
    minHeight: CONTROL_HEIGHT,
    minWidth: 0,
    px: 2,
    py: 0,
    border: 0,
    bg: 'transparent',
    color: 'inherit',
    font: 'inherit',
    textAlign: 'left',
    cursor: 'pointer',
    touchAction: 'manipulation'
  }),
  {
    '&::after': { content: '""', position: 'absolute', inset: 0 },
    '&:focus-visible': { outline: 'none' },
    '@media (forced-colors: active)': {
      '&:focus-visible': { outline: '2px solid CanvasText' }
    }
  }
)

const promptOf = ({ label, count, max }) => {
  if (count === 0) return `${label}…`
  return count < max ? 'Add a country…' : `${count} of ${max} chosen`
}

const ChosenCountry = ({ code, onRemove }) => (
  <Chip>
    <Flag code={code} />
    <ChipName>{countryName(code)}</ChipName>
    <RemoveButton
      type='button'
      aria-label={`Remove ${countryName(code)}`}
      onClick={onRemove}
    >
      <X size={ICON_SIZE} aria-hidden='true' />
    </RemoveButton>
  </Chip>
)

export const CountryPicker = ({
  value,
  onChange,
  label = 'Country',
  max = DEFAULT_MAX,
  'aria-describedby': describedBy,
  ...props
}) => {
  const [isOpen, setIsOpen] = useState(false)
  const fieldRef = useRef(null)
  const triggerRef = useRef(null)
  const openedByTapRef = useRef(false)
  const popupId = useId()
  const { CountryList, hasFailed, load } = useCountryList()
  const isShown = isOpen && Boolean(CountryList)

  const toggle = () => {
    if (CountryList) {
      setIsOpen(open => !open)
      return
    }
    triggerRef.current.focus()
    load()
    setIsOpen(true)
  }

  const cancelPendingOpen = () => {
    if (!CountryList) setIsOpen(false)
  }

  const remove = index => {
    onChange(value.filter((_, position) => position !== index))
    triggerRef.current.focus()
  }

  return (
    <Box {...props}>
      <Field ref={fieldRef} role='group' aria-label={label}>
        {value.length > 0 && (
          <Chosen role='list' aria-label={`${label}, chosen`}>
            {value.map((code, index) => (
              <ChosenCountry
                key={code}
                code={code}
                onRemove={() => remove(index)}
              />
            ))}
          </Chosen>
        )}
        <Trigger
          ref={triggerRef}
          type='button'
          aria-haspopup='dialog'
          aria-expanded={isShown}
          aria-controls={isShown ? popupId : undefined}
          aria-describedby={describedBy}
          aria-busy={isOpen && !CountryList && !hasFailed}
          onPointerEnter={load}
          onFocus={load}
          onPointerDown={event => {
            openedByTapRef.current = event.pointerType !== 'mouse'
          }}
          onKeyDown={event => {
            openedByTapRef.current = false
            if (event.key === 'Escape') cancelPendingOpen()
          }}
          onBlur={cancelPendingOpen}
          onClick={toggle}
        >
          <span>
            {value.length > 0 && (
              <Box as='span' css={visuallyHiddenCss}>
                {`${label}: ${value.map(countryName).join(', ')}. `}
              </Box>
            )}
            {promptOf({ label, count: value.length, max })}
          </span>
          <ChevronDown size={ICON_SIZE} aria-hidden='true' />
        </Trigger>
      </Field>
      {isOpen && hasFailed && (
        <Text
          as='p'
          role='alert'
          css={theme({ pt: 2, color: 'red8', fontSize: 0 })}
        >
          {LOAD_FAILED}
        </Text>
      )}
      {CountryList && (
        <CountryList
          id={popupId}
          label={label}
          value={value}
          max={max}
          isOpen={isOpen}
          fieldRef={fieldRef}
          triggerRef={triggerRef}
          openedByTapRef={openedByTapRef}
          onOpenChange={setIsOpen}
          onChange={onChange}
        />
      )}
    </Box>
  )
}
