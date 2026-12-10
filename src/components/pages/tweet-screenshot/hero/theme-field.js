import React from 'react'
import styled from 'styled-components'
import { Moon, Sun } from 'lucide-react'
import { theme, touchTargets, transition } from 'theme'
import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import Text from 'components/elements/Text'
import { THEMES } from 'helpers/tweet-screenshot'
import { visuallyHiddenCss } from 'helpers/visually-hidden'

const ICON_SIZE = 16

const THEME_OPTION = {
  light: { label: 'Light', Icon: Sun },
  dark: { label: 'Dark', Icon: Moon }
}

const Radio = styled.input`
  ${visuallyHiddenCss}
`

const Option = styled.label`
  ${theme({
    display: 'inline-flex',
    alignItems: 'center',
    gap: 2,
    px: 3,
    minHeight: touchTargets.minHeight,
    borderRadius: 2,
    color: 'black60',
    cursor: 'pointer',
    touchAction: 'manipulation'
  })}
  transition: background-color ${transition.short}, color ${transition.short};

  &:hover {
    ${theme({ color: 'black' })}
  }

  &:has(input:checked) {
    ${theme({ bg: 'black', color: 'white' })}
  }

  &:has(input:focus-visible) {
    ${theme({
      outline: '2px solid',
      outlineColor: 'link',
      outlineOffset: '2px'
    })}
  }
`

export const ThemeField = ({ value, onChange }) => (
  <Flex
    as='fieldset'
    css={theme({
      border: 0,
      p: 0,
      m: 0,
      mt: 3,
      gap: 3,
      alignItems: 'center',
      justifyContent: 'center',
      minWidth: 0
    })}
  >
    <Text as='legend' css={visuallyHiddenCss}>
      Theme of the screenshot
    </Text>
    <Box
      css={theme({
        display: 'inline-flex',
        gap: 1,
        p: 1,
        bg: 'white',
        border: 1,
        borderColor: 'black10',
        borderRadius: 3
      })}
    >
      {THEMES.map(option => {
        const { label, Icon } = THEME_OPTION[option]
        return (
          <Option key={option}>
            <Radio
              type='radio'
              name='theme'
              value={option}
              checked={value === option}
              onChange={() => onChange(option)}
            />
            <Icon size={ICON_SIZE} aria-hidden />
            <Text as='span' css={theme({ fontSize: 1, color: 'inherit' })}>
              {label}
            </Text>
          </Option>
        )
      })}
    </Box>
  </Flex>
)
