import { theme } from 'theme'
import React from 'react'
import styled from 'styled-components'

import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import Spinner from 'components/elements/Spinner'
import Text from 'components/elements/Text'

import { FadeIn } from 'components/patterns/Tools/preview-display-states'

import { formatHistoryUrl } from './format'

const ProgressBarTrack = styled(Box)`
  width: 100%;
  max-width: 400px;
  height: 6px;
  background: #e2e8f0;
  border-radius: 3px;
  overflow: hidden;
`

const ProgressBarFill = styled(Box)`
  height: 100%;
  background: linear-gradient(135deg, #ec4899 0%, #8b5cf6 100%);
  border-radius: 3px;
  transition: width 300ms ease-out;

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`

export const ProcessingPreview = ({
  title,
  bulkProgress,
  completedCount,
  children
}) => {
  const pct =
    bulkProgress.total > 0 ? (completedCount / bulkProgress.total) * 100 : 0

  return (
    <FadeIn
      key='processing'
      css={{
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        minHeight: '380px',
        '@media screen and (min-width: 40em)': { minHeight: '520px' }
      }}
    >
      <Flex
        css={theme({
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          px: 4,
          pt: 4,
          pb: 3,
          textAlign: 'center',
          gap: 3
        })}
      >
        <Spinner width='32px' height='24px' />
        <Box>
          <Text
            aria-live='polite'
            css={theme({
              fontSize: 3,
              fontWeight: 'bold',
              color: 'black80',
              fontFamily: 'sans'
            })}
          >
            {title}
          </Text>
          <Box css={{ minHeight: '24px' }}>
            {bulkProgress.currentUrl && (
              <Text
                css={theme({
                  fontSize: '18px',
                  color: 'black50',
                  fontFamily: 'sans',
                  pt: 1,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                  maxWidth: '400px',
                  mx: 'auto'
                })}
              >
                {formatHistoryUrl(bulkProgress.currentUrl)}
              </Text>
            )}
          </Box>
        </Box>
        <ProgressBarTrack>
          <ProgressBarFill style={{ width: `${pct}%` }} />
        </ProgressBarTrack>
      </Flex>
      <Flex
        css={theme({
          flexDirection: 'column',
          alignItems: 'center',
          px: 4,
          pt: 3,
          pb: 4
        })}
      >
        {children}
      </Flex>
    </FadeIn>
  )
}
