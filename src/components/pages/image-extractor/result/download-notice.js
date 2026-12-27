import React from 'react'
import { theme } from 'theme'
import Box from 'components/elements/Box'
import { Button } from 'components/elements/Button/Button'
import Text from 'components/elements/Text'
import { ToolError } from 'components/patterns/ApiError/ToolError'
import { SIDE_PADDING_BELOW_DESKTOP } from 'components/patterns/Tools/side-margin'
import { FREE_PLAN_REQUESTS_PER_DAY } from 'helpers/free-tier'
import { countImages } from '../shared'
import { useRecoverFocus } from './use-recover-focus'

const countRequests = count =>
  `${count} API ${count === 1 ? 'request' : 'requests'}`

const ZIP_FAILED =
  'We couldn’t create the ZIP. Select fewer images and try again.'

const API_COST = `Open them from the list, or get them through the API: one request per image, and the free plan has ${FREE_PLAN_REQUESTS_PER_DAY} a day.`

const noticeText = ({ saved, blocked, failed, isZipFailed }) =>
  [
    isZipFailed ? ZIP_FAILED : saved > 0 && `Saved ${countImages(saved)}.`,
    failed.length > 0 &&
      `${countImages(failed.length)} couldn’t be downloaded.`,
    blocked.length > 0 &&
      `The browser couldn’t save ${countImages(
        blocked.length
      )}, usually because the site doesn’t allow it. ${API_COST}`
  ]
    .filter(Boolean)
    .join(' ')

const phaseOf = ({ isSavingSelection, isSavingThroughApi }) => {
  if (isSavingSelection) return 'selection'
  return isSavingThroughApi ? 'api' : null
}

const NOTICE_STYLE = {
  pt: 3,
  px: SIDE_PADDING_BELOW_DESKTOP,
  fontSize: 1,
  color: 'black80'
}

export const DownloadNotice = ({ downloads }) => {
  const { blocked, error, isSavingThroughApi, downloadBlocked } = downloads
  const statusRef = useRecoverFocus(phaseOf(downloads))
  const text = isSavingThroughApi
    ? 'Getting the images through the API…'
    : noticeText(downloads)

  return (
    <>
      <Box ref={statusRef} role='status' aria-live='polite' tabIndex={-1}>
        {text && <Text css={theme(NOTICE_STYLE)}>{text}</Text>}
      </Box>
      {blocked.length > 0 && (
        <Box css={theme({ pt: 3, px: SIDE_PADDING_BELOW_DESKTOP })}>
          <Button type='button' onClick={downloadBlocked}>
            Use {countRequests(blocked.length)}
          </Button>
        </Box>
      )}
      {error && <ToolError framed error={error} source='image-extractor' />}
    </>
  )
}
