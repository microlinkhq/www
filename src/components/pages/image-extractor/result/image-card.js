import React, { useState } from 'react'
import styled from 'styled-components'
import { colors, theme, touchTargets, transition } from 'theme'
import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import Spinner from 'components/elements/Spinner'
import Text from 'components/elements/Text'
import { trackEvent } from 'helpers/gtag'
import { useRecoverFocus } from './use-recover-focus'

const PREVIEW_HEIGHT = '140px'
const CHECKER_SIZE = '16px 16px'

const Card = styled(Flex).attrs({ as: 'li' })`
  ${theme({
    flexDirection: 'column',
    minWidth: 0,
    overflow: 'hidden',
    bg: 'white',
    border: 1,
    borderColor: 'black10',
    borderRadius: 3
  })}
  content-visibility: auto;
  contain-intrinsic-size: auto 232px;
  transition: border-color ${transition.short}, box-shadow ${transition.short};

  &:has(input:checked) {
    ${theme({ borderColor: 'link' })}
    box-shadow: inset 0 0 0 1px ${colors.link};
  }

  &:has(input:focus-visible) {
    outline: 2px solid ${colors.link};
    outline-offset: -2px;
  }
`

const PreviewLabel = styled('label')`
  ${theme({
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    height: PREVIEW_HEIGHT,
    m: '2px',
    p: 2
  })}
  cursor: pointer;
  touch-action: manipulation;
  background: repeating-conic-gradient(
      ${colors.black20} 0% 25%,
      ${colors.black10} 0% 50%
    )
    50% / ${CHECKER_SIZE};

  input {
    ${theme({
      position: 'absolute',
      top: 2,
      left: 2,
      m: 0,
      width: '20px',
      height: '20px'
    })}
    accent-color: ${colors.link};
    cursor: pointer;
  }

  img {
    max-width: 100%;
    max-height: 100%;
    object-fit: contain;
  }
`

const cardAction = `
  background: none;
  border: 0;
  cursor: pointer;
  text-decoration: none;
  touch-action: manipulation;

  &:hover {
    text-decoration: underline;
  }

  &:focus-visible {
    outline: 2px solid ${colors.link};
    outline-offset: -2px;
  }
`

const ACTION_STYLE = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 2,
  minHeight: touchTargets.minHeight,
  px: 0,
  color: 'link',
  fontFamily: 'sans',
  fontSize: 1
}

const DownloadAction = styled('button')`
  ${theme(ACTION_STYLE)}
  ${cardAction}

  &[aria-disabled='true'] {
    ${theme({ color: 'black60' })}
    cursor: not-allowed;
    text-decoration: none;
  }
`

const OpenAction = styled('a')`
  ${theme(ACTION_STYLE)}
  ${cardAction}
`

const dimensionsOf = ({ width, height }) =>
  width && height ? `${width} × ${height}` : null

const fileOf = ({ format, size }) =>
  [format.toUpperCase(), size].filter(Boolean).join(' · ')

export const detailsOf = image => [
  dimensionsOf(image) ?? 'Unknown dimensions',
  fileOf(image) || 'Unknown format'
]

const OpenImage = ({ image, focus }) => (
  <OpenAction
    ref={useRecoverFocus(focus ? 'replaced' : null)}
    href={image.url}
    target='_blank'
    rel='noopener noreferrer'
    aria-label={`Open image ${image.filename} in a new tab`}
    onClick={() => trackEvent('image extractor open image')}
  >
    Open image
  </OpenAction>
)

const Preview = ({ url }) => {
  const [isBroken, setIsBroken] = useState(false)
  if (isBroken) {
    return (
      <Text css={theme({ fontSize: 0, color: 'black60' })}>No preview</Text>
    )
  }
  return (
    <img
      src={url}
      alt=''
      loading='lazy'
      decoding='async'
      referrerPolicy='no-referrer'
      onError={() => setIsBroken(true)}
    />
  )
}

export const ImageCard = ({
  image,
  isSelected,
  isOpenOnly,
  focusOpen,
  isSaving,
  isDisabled,
  onToggle,
  onDownload
}) => (
  <Card>
    <PreviewLabel>
      <input
        type='checkbox'
        aria-label={`Select ${image.filename}`}
        checked={isSelected}
        onChange={() => onToggle(image.url)}
      />
      <Preview url={image.url} />
    </PreviewLabel>
    <Box css={theme({ px: 3, pt: 2, minWidth: 0 })}>
      <Text
        title={image.filename}
        css={theme({
          fontSize: 1,
          fontWeight: 'bold',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap'
        })}
      >
        {image.filename}
      </Text>
      <Text
        css={theme({
          pt: 1,
          fontSize: 0,
          color: 'black60',
          fontVariantNumeric: 'tabular-nums'
        })}
      >
        {detailsOf(image).map(detail => (
          <Box key={detail}>{detail}</Box>
        ))}
      </Text>
      {isOpenOnly
        ? (
          <OpenImage image={image} focus={focusOpen} />
          )
        : (
          <DownloadAction
            type='button'
            aria-label={`Download ${image.filename}`}
            aria-disabled={isDisabled}
            onClick={() => !isDisabled && onDownload(image)}
          >
            {isSaving ? 'Downloading…' : 'Download'}
            {isSaving && <Spinner width='14px' height='14px' />}
          </DownloadAction>
          )}
    </Box>
  </Card>
)
