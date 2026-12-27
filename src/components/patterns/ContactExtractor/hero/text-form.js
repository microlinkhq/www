import React from 'react'
import styled from 'styled-components'
import { theme } from 'theme'
import Box from 'components/elements/Box'
import { Button } from 'components/elements/Button/Button'
import Flex from 'components/elements/Flex'
import Label from 'components/elements/Label'
import Text from 'components/elements/Text'
import {
  fieldChrome,
  fieldChromeTokens
} from 'components/elements/field-chrome'

const TextArea = styled.textarea(
  fieldChromeTokens,
  fieldChrome({
    focus: '&:focus-visible',
    invalid: "&[aria-invalid='true']",
    disabled: '&:disabled'
  }),
  { resize: 'vertical', '&:focus-visible': { outline: 'none' } },
  theme({
    display: 'block',
    width: '100%',
    minHeight: '180px',
    p: 3,
    fontFamily: 'sans',
    fontSize: 2,
    lineHeight: 2
  })
)

const submitOnShortcut = event => {
  if (event.key !== 'Enter' || !(event.metaKey || event.ctrlKey)) return
  event.preventDefault()
  event.currentTarget.form.requestSubmit()
}

export const TextForm = ({
  id,
  placeholder,
  text,
  error,
  isLoading,
  onChange,
  onSubmit
}) => {
  const errorId = `${id}-error`
  const privacyId = `${id}-privacy`

  return (
    <Box
      as='form'
      onSubmit={onSubmit}
      css={theme({
        pt: [4, 4, 5, 5],
        px: [3, 0],
        mx: 'auto',
        width: '100%',
        maxWidth: '640px'
      })}
    >
      <Label htmlFor={id} css={theme({ display: 'block', pb: 2, fontSize: 1 })}>
        Your text
      </Label>
      <TextArea
        id={id}
        name='text'
        value={text}
        placeholder={placeholder}
        spellCheck={false}
        autoComplete='off'
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${errorId} ${privacyId}` : privacyId}
        onChange={onChange}
        onKeyDown={submitOnShortcut}
      />
      {error && (
        <Text
          as='p'
          id={errorId}
          role='alert'
          css={theme({ pt: 2, color: 'red8', fontSize: 1 })}
        >
          {error}
        </Text>
      )}
      <Flex
        css={theme({
          pt: 3,
          gap: 3,
          flexDirection: ['column', 'row'],
          alignItems: ['stretch', 'center'],
          justifyContent: 'space-between'
        })}
      >
        <Text
          as='p'
          id={privacyId}
          css={theme({ fontSize: 1, color: 'black60' })}
        >
          Read in your browser. Your text is never sent anywhere.
        </Text>
        <Button type='submit' loading={isLoading}>
          Extract
        </Button>
      </Flex>
    </Box>
  )
}
