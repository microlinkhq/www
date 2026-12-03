import { colors, theme, transition } from 'theme'
import React from 'react'
import styled from 'styled-components'

import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import Input from 'components/elements/Input/Input'
import Text from 'components/elements/Text'

import {
  CheckboxLabel,
  GenerateButton,
  OptionLabel,
  PanelSection,
  SegmentedControl
} from 'components/pages/screenshot'

import { SIZE_LIMITS } from 'helpers/html-to-image'
import { TEMPLATES } from '../templates'
import { FORMAT_OPTIONS, SCALE_OPTIONS } from '../shared'

export const HTML_FIELD_ID = 'html-to-image-source'
export const HTML_ERROR_ID = 'html-to-image-error'

const HtmlTextarea = styled.textarea`
  width: 100%;
  min-height: 280px;
  resize: vertical;
  font-size: 16px;
  line-height: 1.5;
  tab-size: 2;
  white-space: pre;
  overflow-x: auto;
  ${theme({
    fontFamily: 'mono',
    p: '12px',
    borderRadius: 2,
    border: 1,
    borderColor: 'black10',
    color: 'black80',
    bg: 'white'
  })}
  outline: none;
  transition: border-color ${transition.medium};

  &:focus-visible {
    border-color: ${colors.link};
  }

  &[aria-invalid='true'] {
    border-color: ${colors.red7};
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`

const TEMPLATE_OPTIONS = TEMPLATES.map(({ value, label }) => ({ value, label }))

const submitOnShortcut = onSubmit => event => {
  if (!(event.metaKey || event.ctrlKey) || event.key !== 'Enter') return
  event.preventDefault()
  onSubmit()
}

const SizeInput = ({ name, label, value, disabled, onChange }) => (
  <Box css={{ flex: 1 }}>
    <Input
      label={label}
      id={`html-to-image-${name}`}
      type='number'
      inputMode='numeric'
      min={SIZE_LIMITS.min}
      max={SIZE_LIMITS.max}
      disabled={disabled}
      value={value}
      onChange={event => onChange(name, event.target.value)}
      labelCss={{ pr: 1 }}
      css={theme({ width: '100%', fontSize: 1 })}
    />
  </Box>
)

export const OptionsPanel = ({
  html,
  template,
  options,
  inputError,
  isLoading,
  changeHtml,
  changeOption,
  pickTemplate,
  generate
}) => (
  <Box
    as='form'
    onSubmit={event => {
      event.preventDefault()
      generate()
    }}
  >
    <PanelSection>
      <OptionLabel as='span'>Start from</OptionLabel>
      <SegmentedControl
        name='Template'
        options={TEMPLATE_OPTIONS}
        value={template}
        onChange={pickTemplate}
      />
    </PanelSection>

    <PanelSection>
      <OptionLabel htmlFor={HTML_FIELD_ID}>HTML and CSS</OptionLabel>
      <HtmlTextarea
        id={HTML_FIELD_ID}
        name='html'
        wrap='off'
        value={html}
        spellCheck={false}
        autoCapitalize='none'
        autoCorrect='off'
        placeholder='<h1 style="color: tomato">Hello</h1>…'
        aria-invalid={Boolean(inputError)}
        aria-describedby={inputError ? HTML_ERROR_ID : undefined}
        onChange={event => changeHtml(event.target.value)}
        onKeyDown={submitOnShortcut(generate)}
      />
      {inputError && (
        <Text
          as='p'
          id={HTML_ERROR_ID}
          role='alert'
          css={theme({ pt: 1, color: 'red8', fontSize: 0 })}
        >
          {inputError}
        </Text>
      )}
    </PanelSection>

    <PanelSection>
      <OptionLabel as='span'>Size in pixels</OptionLabel>
      <Flex css={theme({ gap: 2, pt: 2 })}>
        <SizeInput
          name='width'
          label='Width'
          value={options.width}
          onChange={changeOption}
        />
        <SizeInput
          name='height'
          label='Height'
          value={options.height}
          disabled={options.fullPage}
          onChange={changeOption}
        />
      </Flex>
      <CheckboxLabel>
        <input
          type='checkbox'
          checked={options.fullPage}
          onChange={event => changeOption('fullPage', event.target.checked)}
        />
        <Text css={theme({ pl: 2, fontSize: 1, color: 'black80' })}>
          Fit the height to the content
        </Text>
      </CheckboxLabel>
    </PanelSection>

    <PanelSection>
      <OptionLabel as='span'>Pixel density</OptionLabel>
      <SegmentedControl
        name='Pixel density'
        options={SCALE_OPTIONS}
        value={options.scale}
        onChange={value => changeOption('scale', value)}
      />
    </PanelSection>

    <PanelSection>
      <OptionLabel as='span'>Format</OptionLabel>
      <SegmentedControl
        name='Format'
        options={FORMAT_OPTIONS}
        value={options.format}
        onChange={value => changeOption('format', value)}
      />
    </PanelSection>

    <GenerateButton type='submit' loading={isLoading}>
      Generate image
    </GenerateButton>
  </Box>
)
