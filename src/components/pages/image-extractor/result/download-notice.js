import React from 'react'
import { theme } from 'theme'
import Box from 'components/elements/Box'
import { Button } from 'components/elements/Button/Button'
import Text from 'components/elements/Text'
import { ToolError } from 'components/patterns/ApiError/ToolError'
import { FREE_PLAN_REQUESTS_PER_DAY } from 'helpers/free-tier'
import { useRecoverFocus } from './use-recover-focus'

export const countImages = count =>
  `${count} ${count === 1 ? 'image' : 'images'}`

const countRequests = count =>
  `${count} API ${count === 1 ? 'request' : 'requests'}`

const ZIP_FAILED =
  'We couldn’t create the ZIP. Select fewer images and try again.'

const API_COST = `Open them from the list, or get them through the API: one request per image, and the free plan has ${FREE_PLAN_REQUESTS_PER_DAY} a day.`

export const noticeText = ({ saved, blocked, failed, isZipFailed }) => {
  if (isZipFailed) return ZIP_FAILED
  return [
    saved > 0 && `Saved ${countImages(saved)}.`,
    failed.length > 0 &&
      `${countImages(failed.length)} couldn’t be downloaded.`,
    blocked.length > 0 &&
      `The browser couldn’t save ${countImages(
        blocked.length
      )}, usually because the site doesn’t allow it. ${API_COST}`
  ]
    .filter(Boolean)
    .join(' ')
}

const phaseOf = ({ isSavingSelection, isSavingThroughApi }) => {
  if (isSavingSelection) return 'selection'
  return isSavingThroughApi ? 'api' : null
}

const NOTICE_STYLE = { pt: 3, px: [3, 0], fontSize: 1, color: 'black80' }

export const DownloadNotice = ({ downloads, onDownloadBlocked }) => {
  const { blocked, error, isSavingThroughApi, busy } = downloads
  const statusRef = useRecoverFocus(phaseOf(downloads))
  const text = isSavingThroughApi
    ? 'Getting the images through the API…'
    : noticeText(downloads)

  return (
    <>
      <Box ref={statusRef} role='status' aria-live='polite' tabIndex={-1}>
        {text && <Text css={theme(NOTICE_STYLE)}>{text}</Text>}
      </Box>
      {blocked.length > 0 && !busy && (
        <Box css={theme({ pt: 3, px: [3, 0] })}>
          <Button type='button' onClick={onDownloadBlocked}>
            Use {countRequests(blocked.length)}
          </Button>
        </Box>
      )}
      {error && <ToolError framed error={error} source='image-extractor' />}
    </>
  )
}
