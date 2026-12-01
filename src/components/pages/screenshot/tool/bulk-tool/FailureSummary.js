import { theme } from 'theme'
import React from 'react'
import { TriangleExclamationPoint } from 'lucide-react'

import Box from 'components/elements/Box'
import Text from 'components/elements/Text'

import { UpgradePrompt } from 'components/patterns/ApiError/UpgradePrompt'

import { SummaryIcon, SummaryTitle } from './BatchSummary'
import { DownloadZipButton } from './DownloadZipButton'

export const FailureHeading = ({ iconColor, iconBackground, children }) => (
  <>
    <SummaryIcon css={theme({ mt: 4 })} style={{ background: iconBackground }}>
      <TriangleExclamationPoint size={28} color={iconColor} />
    </SummaryIcon>
    <SummaryTitle>{children}</SummaryTitle>
  </>
)

export const PartialDownload = ({
  successCount,
  fileLabel,
  onDownloadZip,
  isZipping,
  zipError
}) => (
  <>
    {successCount > 0 && (
      <DownloadZipButton onDownloadZip={onDownloadZip} isZipping={isZipping}>
        Download ZIP ({successCount} {fileLabel})
      </DownloadZipButton>
    )}
    {zipError && (
      <Text role='alert' css={theme({ color: 'red9', fontSize: 0 })}>
        {zipError}
      </Text>
    )}
  </>
)

export const BatchUpgradePrompt = ({ upgradeError, source }) => {
  if (!upgradeError) return null

  return (
    <Box css={theme({ mb: 4 })}>
      <UpgradePrompt code={upgradeError.code} source={source} />
    </Box>
  )
}
