import React from 'react'
import { theme } from 'theme'
import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import Text from 'components/elements/Text'
import { Button } from 'components/elements/Button/Button'
import Input, { URL_FIELD_WIDTH } from 'components/elements/Input/Input'

export const UrlForm = ({
  id,
  label,
  example,
  icon,
  buttonLabel,
  isLoading,
  error,
  onSubmit,
  stretch = true,
  children,
  ...inputProps
}) => {
  const errorId = `${id}-error`
  const fullWidthOnMobile = stretch && { width: ['100%', 'auto'] }

  return (
    <>
      <Flex
        css={theme({
          justifyContent: 'center',
          alignItems: 'center',
          ...(stretch && { width: '100%', minWidth: 0 })
        })}
      >
        <Flex
          as='form'
          css={theme({
            mt: [2, 2, 3, 3],
            pt: [3, 3, 4, 4],
            pb: 2,
            mx: [0, 0, 'auto', 'auto'],
            ...(stretch && { width: ['100%', 'auto'], maxWidth: '100%' }),
            justifyContent: 'center',
            flexDirection: ['column', 'column', 'row', 'row']
          })}
          onSubmit={onSubmit}
        >
          <Box css={theme({ ...fullWidthOnMobile })}>
            <Input
              id={id}
              autoFocus
              labelCss={{
                width: [
                  '100%',
                  URL_FIELD_WIDTH,
                  URL_FIELD_WIDTH,
                  URL_FIELD_WIDTH
                ]
              }}
              css={theme({ fontSize: 2, width: '100%' })}
              iconComponent={icon}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? errorId : undefined}
              label={label}
              autoCapitalize='none'
              autoComplete='url'
              autoCorrect='off'
              inputMode='url'
              name='url'
              example={example}
              spellCheck={false}
              type='text'
              {...inputProps}
            />
          </Box>
          {children}
          <Button
            type='submit'
            css={theme({
              mt: [3, 3, 0, 0],
              ml: [0, 2, 2, 2],
              ...fullWidthOnMobile
            })}
            loading={isLoading}
          >
            {buttonLabel}
          </Button>
        </Flex>
      </Flex>

      {error && (
        <Text
          as='p'
          id={errorId}
          role='alert'
          css={theme({
            mt: 1,
            color: 'red8',
            fontSize: 1,
            textAlign: 'center'
          })}
        >
          {error}
        </Text>
      )}
    </>
  )
}
