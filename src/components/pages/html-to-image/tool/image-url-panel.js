import React, { useId } from 'react'
import { layout, theme } from 'theme'

import Box from 'components/elements/Box'
import Caps from 'components/elements/Caps'
import Flex from 'components/elements/Flex'
import Input from 'components/elements/Input/Input'
import Text from 'components/elements/Text'
import { Button } from 'components/elements/Button/Button'
import ArrowLink from 'components/patterns/ArrowLink'
import MultiCodeEditorInteractive from 'components/patterns/MultiCodeEditor/MultiCodeEditorInteractive'
import { useClipboard } from 'components/hook/use-clipboard'
import { trackEvent } from 'helpers/gtag'
import { findVariables } from 'helpers/html-to-image'

import { COPY_URL_EVENT } from '../shared'

export const PANEL_TITLE = 'Image URL'
export const NO_VARIABLES_HINT =
  'Write {{name}} anywhere in your HTML and it becomes a URL parameter.'
export const EMPTY_URL_HINT = 'Paste some HTML to get its image URL.'
export const TOO_LARGE_HINT =
  'This HTML is too large for one URL. Move big inline images or fonts to URLs.'
export const BUILD_FAILED_HINT =
  'This browser cannot build the image URL. Open the tool in a recent Chrome, Firefox or Safari.'
export const COPIED_TEXT = 'Image URL copied'

const EDITOR_HEIGHT = 220
const EDITOR_FRAME_HEIGHT = '384px'

export const submitOnEnter = onSubmit => event => {
  if (event.key !== 'Enter' || event.nativeEvent?.isComposing) return
  event.preventDefault()
  onSubmit()
}

export const urlHint = ({ html, tooLarge, failed }) => {
  if (!html.trim()) return EMPTY_URL_HINT
  if (tooLarge) return TOO_LARGE_HINT
  if (failed) return BUILD_FAILED_HINT
  return ''
}

const SectionLabel = ({ id, children }) => (
  <Caps as='h3' id={id} css={theme({ m: 0, pb: 2, color: 'black60' })}>
    {children}
  </Caps>
)

const VariableFields = ({ html, values, changeValue, onSubmit }) => {
  const labelId = useId()
  const names = findVariables(html)

  return (
    <Box
      as='section'
      aria-labelledby={labelId}
      css={theme({ flex: [null, null, 2, 2], minWidth: 0 })}
    >
      <SectionLabel id={labelId}>Variables</SectionLabel>
      {names.length === 0
        ? (
          <Text css={theme({ color: 'black60' })}>{NO_VARIABLES_HINT}</Text>
          )
        : (
          <Flex css={theme({ flexDirection: 'column', gap: 2 })}>
            {names.map(name => (
              <Input
                key={name}
                label={name}
                name={name}
                value={Object.hasOwn(values, name) ? values[name] : ''}
                placeholder={`{{${name}}}`}
                autoComplete='off'
                spellCheck={false}
                onChange={event => changeValue(name, event.target.value)}
                onKeyDown={submitOnEnter(onSubmit)}
                labelCss={{ width: '100%' }}
              />
            ))}
          </Flex>
          )}
    </Box>
  )
}

const UrlCode = ({ mqlCode }) => (
  <Box
    css={theme({
      width: '100%',
      minHeight: EDITOR_FRAME_HEIGHT,
      '& > div, & > div > div:first-child': { width: '100%' }
    })}
  >
    {mqlCode && (
      <MultiCodeEditorInteractive height={EDITOR_HEIGHT} mqlCode={mqlCode} />
    )}
  </Box>
)

const UrlField = ({ html, url, mqlCode, tooLarge, failed }) => {
  const labelId = useId()
  const [ClipboardComponent, toClipboard] = useClipboard()
  const hint = urlHint({ html, tooLarge, failed })

  return (
    <Box
      as='section'
      aria-labelledby={labelId}
      css={theme({ flex: [null, null, 3, 3], minWidth: 0 })}
    >
      <SectionLabel id={labelId}>{PANEL_TITLE}</SectionLabel>
      <Text aria-live='polite' css={theme({ color: 'black60' })}>
        {hint}
      </Text>
      {!hint && <UrlCode mqlCode={mqlCode} />}
      <Flex
        css={theme({
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 3,
          pt: 3
        })}
      >
        <Button
          disabled={!url}
          onClick={() => {
            trackEvent(COPY_URL_EVENT)
            toClipboard({ copy: url, text: COPIED_TEXT })
          }}
        >
          Copy URL
        </Button>
        <ArrowLink href='/docs/api/parameters/embed'>How embed works</ArrowLink>
      </Flex>
      <ClipboardComponent />
    </Box>
  )
}

export const ImageUrlPanel = ({
  html,
  values,
  url,
  mqlCode,
  tooLarge,
  failed,
  changeValue,
  onSubmit
}) => (
  <Box
    css={theme({
      mt: 3,
      p: [3, 3, 4, 4],
      bg: 'white',
      border: 1,
      borderColor: 'black10',
      borderRadius: 5,
      boxShadow: 2
    })}
  >
    <Text as='h2' css={theme({ m: 0, fontWeight: 'bold' })}>
      Generate it on demand
    </Text>
    <Text css={theme({ pt: 1, color: 'black60', maxWidth: layout.small })}>
      Put the URL in an img tag or an og:image. Change a value in the URL and
      the API renders a new image.
    </Text>
    <Flex
      css={theme({
        flexDirection: ['column', 'column', 'row', 'row'],
        gap: [4, 4, 5, 5],
        pt: 4
      })}
    >
      <VariableFields
        html={html}
        values={values}
        changeValue={changeValue}
        onSubmit={onSubmit}
      />
      <UrlField
        html={html}
        url={url}
        mqlCode={mqlCode}
        tooLarge={tooLarge}
        failed={failed}
      />
    </Flex>
  </Box>
)
