import React, { useMemo, useRef, useState } from 'react'
import { Combobox } from '@base-ui/react/combobox'
import { Check } from 'lucide-react'
import styled from 'styled-components'
import { colors, space, theme, touchTargets, transition } from 'theme'
import { Flag } from './Flag'
import { listCountries, searchCountries } from './countries'

const FIELD_GAP = 8
const VIEWPORT_GAP = 8
const LIST_HEIGHT = 320
const SEARCH_HEIGHT = 48
const STATUS_HEIGHT = 40
const CHECK_SIZE = 16
const LAYER_OVER_TOOLBAR = 102

const Positioner = styled(Combobox.Positioner)({ zIndex: LAYER_OVER_TOOLBAR })

const Popup = styled(Combobox.Popup)(
  theme({
    display: 'flex',
    flexDirection: 'column',
    boxSizing: 'border-box',
    width: 'var(--anchor-width, 100%)',
    maxWidth: 'var(--available-width, 100vw)',
    maxHeight: 'var(--available-height, 100vh)',
    overflow: 'hidden',
    bg: 'white',
    color: 'black80',
    border: 1,
    borderColor: 'black10',
    borderRadius: 4,
    boxShadow: 4,
    fontFamily: 'sans',
    fontSize: 1,
    lineHeight: 0,
    textAlign: 'left'
  }),
  {
    '&:focus-visible': { outline: 'none' },
    '@media (prefers-reduced-motion: no-preference)': {
      transition: `opacity ${transition.short}, transform ${transition.short}`,
      '&[data-starting-style], &[data-ending-style]': {
        opacity: 0,
        transform: 'translateY(-4px)'
      }
    }
  }
)

const Search = styled(Combobox.Input)(
  theme({
    flexShrink: 0,
    boxSizing: 'border-box',
    width: '100%',
    height: SEARCH_HEIGHT,
    px: 3,
    border: 0,
    borderBottom: 1,
    borderBottomColor: 'black10',
    borderRadius: 0,
    bg: 'white',
    color: 'black80',
    fontFamily: 'sans',
    fontSize: 1
  }),
  {
    appearance: 'none',
    '&::placeholder': { color: colors.black60, opacity: 1 },
    '&:focus-visible': {
      outline: 'none',
      boxShadow: `inset 0 -2px 0 ${colors.link}`
    }
  }
)

const Status = styled(Combobox.Status)(
  theme({ flexShrink: 0, color: 'black60', fontSize: 0 }),
  {
    '&:not(:empty)': {
      display: 'flex',
      alignItems: 'center',
      minHeight: STATUS_HEIGHT,
      paddingLeft: space[3],
      paddingRight: space[3]
    }
  }
)

const Results = styled.div(
  theme({
    position: 'relative',
    flex: '0 1 auto',
    minHeight: 0,
    height: LIST_HEIGHT,
    overflowY: 'auto',
    overscrollBehavior: 'contain'
  })
)

const Empty = styled(Combobox.Empty)(theme({ color: 'black60' }), {
  '&:not(:empty)': { padding: space[3] }
})

const List = styled(Combobox.List)(theme({ p: 1 }), {
  '&[data-empty]': { padding: 0 },
  '&:focus-visible': { outline: 'none' }
})

const Row = styled(Combobox.Item)(
  theme({
    display: 'flex',
    alignItems: 'center',
    gap: 2,
    boxSizing: 'border-box',
    minHeight: touchTargets.minHeight,
    px: 2,
    borderRadius: 3,
    cursor: 'pointer',
    userSelect: 'none'
  }),
  {
    contentVisibility: 'auto',
    containIntrinsicSize: `auto ${touchTargets.minHeight}`,
    '&:focus-visible': { outline: 'none' },
    '&[data-highlighted]': { backgroundColor: colors.gray1 },
    '&[data-disabled]': { opacity: 0.5, cursor: 'not-allowed' },
    '@media (forced-colors: active)': {
      '&[data-highlighted]': { outline: '2px solid Highlight' }
    }
  }
)

const Name = styled.span(theme({ flex: 1, minWidth: 0 }))

const Chosen = styled(Combobox.ItemIndicator)(
  theme({ display: 'flex', color: 'link' })
)

const CallingCode = styled.span(
  theme({ color: 'black60', fontVariantNumeric: 'tabular-nums' })
)

const CountryRow = ({ country: { code, name, callingCode }, isDisabled }) => (
  <Row value={code} disabled={isDisabled}>
    <Flag code={code} />
    <Name>{name}</Name>
    <Chosen>
      <Check size={CHECK_SIZE} aria-hidden='true' />
    </Chosen>
    <CallingCode>+{callingCode}</CallingCode>
  </Row>
)

export const CountryList = ({
  id,
  label,
  value,
  max,
  isOpen,
  fieldRef,
  triggerRef,
  openedByTouchRef,
  onOpenChange,
  onChange
}) => {
  const [query, setQuery] = useState('')
  const popupRef = useRef(null)
  const searchRef = useRef(null)
  const countries = useMemo(listCountries, [])
  const matches = useMemo(
    () => searchCountries(countries, query),
    [countries, query]
  )
  const isFull = value.length >= max

  const handleOpenChange = (open, details) => {
    const pressedField = fieldRef.current?.contains(details.event.target)
    if (details.reason === 'outside-press' && pressedField) {
      details.cancel()
      return
    }
    onOpenChange(open)
  }

  const keepKeyboardClosed = event => {
    if (openedByTouchRef.current) event.preventBaseUIHandler()
  }

  return (
    <Combobox.Root
      multiple
      autoHighlight
      items={countries}
      filteredItems={matches}
      value={value}
      onValueChange={onChange}
      inputValue={query}
      onInputValueChange={setQuery}
      open={isOpen}
      onOpenChange={handleOpenChange}
    >
      <Combobox.Portal>
        <Positioner
          anchor={fieldRef}
          align='start'
          sideOffset={FIELD_GAP}
          collisionPadding={VIEWPORT_GAP}
        >
          <Popup
            id={id}
            ref={popupRef}
            aria-label={label}
            initialFocus={() =>
              openedByTouchRef.current ? popupRef.current : searchRef.current}
            finalFocus={triggerRef}
            onFocus={keepKeyboardClosed}
          >
            <Search
              ref={searchRef}
              aria-label='Search countries'
              placeholder='e.g. United States'
              autoComplete='off'
              autoCorrect='off'
              spellCheck={false}
              enterKeyHint='done'
            />
            <Status>
              {isFull && `${max} chosen. Remove one to add another.`}
            </Status>
            <Results tabIndex={-1}>
              <Empty>
                {matches.length === 0 &&
                  `No country matches “${query.trim()}”. Try its name or its calling code.`}
              </Empty>
              <List aria-label={label}>
                {country => (
                  <CountryRow
                    key={country.code}
                    country={country}
                    isDisabled={isFull && !value.includes(country.code)}
                  />
                )}
              </List>
            </Results>
          </Popup>
        </Positioner>
      </Combobox.Portal>
    </Combobox.Root>
  )
}
