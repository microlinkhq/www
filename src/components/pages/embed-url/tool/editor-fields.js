import { colors, theme } from 'theme'
import styled from 'styled-components'
import Box from 'components/elements/Box'
import Caps from 'components/elements/Caps'
import Flex from 'components/elements/Flex'
import Text from 'components/elements/Text'

export const SectionHeader = styled(Caps)`
  ${theme({
    fontSize: 0,
    fontWeight: 'bold',
    color: 'black60',
    pb: 2,
    pt: 2
  })}
  display: block;
  letter-spacing: 1px;
`

export const GroupLabel = styled(Caps)`
  ${theme({ fontSize: 0, color: 'black40', pt: 2, pb: '4px' })}
  display: block;
  letter-spacing: 0.6px;
  font-weight: 500;
`

export const FormRow = styled(Flex)`
  ${theme({ py: '6px', gap: 3 })}
  align-items: center;
  justify-content: space-between;
`

export const FieldStack = styled(Box)`
  ${theme({ py: 2 })}
`

export const FormLabel = styled(Text)`
  ${theme({ fontSize: 1, color: 'black80', fontFamily: 'sans' })}
  flex: 1;
  min-width: 0;
`

export const FIELD_INPUT_CSS = theme({ fontFamily: 'mono', fontSize: 1 })

export const HEX_INPUT_CSS = theme({
  fontFamily: 'mono',
  fontSize: 1,
  textTransform: 'lowercase'
})

export const PIXELS_FIELD_SHELL = { width: '96px', flexShrink: 0 }

export const HEX_FIELD_SHELL = { width: '120px', flexShrink: 0 }

export const SelectField = styled.select`
  ${theme({
    fontFamily: 'sans',
    fontSize: 0,
    fontWeight: 'bold',
    px: 2,
    py: '6px',
    borderRadius: '6px',
    border: 1,
    borderColor: 'black10',
    color: 'black80'
  })}
  background: white;
  cursor: pointer;
  min-width: 90px;

  &:focus {
    outline: none;
    border-color: ${colors.link};
    box-shadow: 0 0 0 1px ${colors.link};
  }
`

export const ColorField = styled.input.attrs({ type: 'color' })`
  width: 28px;
  height: 28px;
  padding: 0;
  border: 1px solid ${colors.black10};
  border-radius: 6px;
  background: white;
  cursor: pointer;
  flex-shrink: 0;

  &::-webkit-color-swatch-wrapper {
    padding: 2px;
  }
  &::-webkit-color-swatch {
    border: none;
    border-radius: 4px;
  }
`

export const CheckboxWrap = styled(Flex).attrs({ as: 'label' })`
  ${theme({ gap: 2, py: '6px' })}
  align-items: center;
  cursor: pointer;
  user-select: none;

  & input {
    accent-color: ${colors.link};
    cursor: pointer;
  }
`

export const RangeInput = styled.input.attrs({ type: 'range' })`
  flex: 1;
  min-width: 80px;
  accent-color: ${colors.link};
  cursor: pointer;

  &:focus-visible {
    outline: 2px solid ${colors.link};
    outline-offset: 4px;
    border-radius: 2px;
  }
`

export const HelpIconWrap = styled(Box).attrs({ as: 'span' })`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 2px;
  margin-left: 4px;
  color: ${colors.black40};
  line-height: 0;

  &:hover {
    color: ${colors.black80};
  }
`
