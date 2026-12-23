import { colors, theme } from 'theme'
import React, { useState, useEffect } from 'react'
import styled, { css, keyframes } from 'styled-components'
import Box from 'components/elements/Box'
import Text from 'components/elements/Text'
import { FadeIn } from 'components/patterns/Tools/preview-display-states'

const LOADING_MESSAGES = [
  'Fetching the link.',
  'Reading the page.',
  'Looking for an embed.',
  'Building your preview.',
  'Almost ready.'
]

const LOADING_TICK_MS = 2500

const SKELETON_VARIANTS = ['large', 'wide', 'small']

const skeletonShimmer = keyframes`
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
`

const SKELETON_TRANSITION = '500ms cubic-bezier(0.4, 0, 0.2, 1)'

const SKELETON_BLOCK_BG = css`
  background: linear-gradient(90deg, #efefef 0%, #e4e4e4 50%, #efefef 100%);
  background-size: 200% 100%;
  animation: ${skeletonShimmer} 1.6s ease-in-out infinite;
  @media (prefers-reduced-motion: reduce) {
    animation: none;
    background: #ececec;
  }
`

const SkeletonImage = styled(Box)`
  position: absolute;
  ${SKELETON_BLOCK_BG}
  transition:
    top ${SKELETON_TRANSITION},
    left ${SKELETON_TRANSITION},
    right ${SKELETON_TRANSITION},
    width ${SKELETON_TRANSITION},
    height ${SKELETON_TRANSITION},
    border-radius ${SKELETON_TRANSITION};
`

const SkeletonBody = styled(Box)`
  position: absolute;
  display: flex;
  flex-direction: column;
  justify-content: center;
  transition: top ${SKELETON_TRANSITION}, left ${SKELETON_TRANSITION},
    right ${SKELETON_TRANSITION}, bottom ${SKELETON_TRANSITION},
    padding ${SKELETON_TRANSITION}, gap ${SKELETON_TRANSITION};
`

const SkeletonLine = styled(Box).withConfig({
  shouldForwardProp: prop => !['$width', '$height'].includes(prop)
})`
  ${SKELETON_BLOCK_BG}
  height: ${({ $height = 10 }) => `${$height}px`};
  width: ${({ $width = '100%' }) => $width};
  border-radius: 4px;
  transition: width ${SKELETON_TRANSITION}, height ${SKELETON_TRANSITION};
`

const SkeletonStage = styled(Box)`
  width: 100%;
  max-width: 380px;
  height: 260px;
  display: flex;
  align-items: center;
  justify-content: center;
`

const SkeletonCard = styled(Box).withConfig({
  shouldForwardProp: prop => prop !== '$variant'
})`
  position: relative;
  width: 100%;
  background: #fff;
  border: 1px solid ${colors.black10};
  overflow: hidden;
  transition: height ${SKELETON_TRANSITION},
    border-radius ${SKELETON_TRANSITION};

  &[data-variant='large'] {
    height: 260px;
    border-radius: 8px;
  }
  &[data-variant='wide'] {
    height: 140px;
    border-radius: 8px;
  }
  &[data-variant='small'] {
    height: 64px;
    border-radius: 12px;
  }

  &[data-variant='large'] ${SkeletonImage} {
    top: 0;
    left: 0;
    right: 0;
    width: 100%;
    height: 56.25%;
    border-radius: 0;
  }
  &[data-variant='wide'] ${SkeletonImage} {
    top: 0;
    left: 0;
    width: 140px;
    height: 100%;
    border-radius: 0;
  }
  &[data-variant='small'] ${SkeletonImage} {
    top: 14px;
    left: 14px;
    width: 36px;
    height: 36px;
    border-radius: 8px;
  }

  &[data-variant='large'] ${SkeletonBody} {
    top: 56.25%;
    left: 0;
    right: 0;
    bottom: 0;
    padding: 14px 16px;
    gap: 8px;
  }
  &[data-variant='wide'] ${SkeletonBody} {
    top: 0;
    left: 140px;
    right: 0;
    bottom: 0;
    padding: 14px;
    gap: 8px;
  }
  &[data-variant='small'] ${SkeletonBody} {
    top: 14px;
    left: 60px;
    right: 14px;
    bottom: 14px;
    padding: 0;
    gap: 6px;
  }
`

const SkeletonLoader = ({ tick = 0 }) => {
  const variant = SKELETON_VARIANTS[tick % SKELETON_VARIANTS.length]

  return (
    <SkeletonStage aria-hidden='true'>
      <SkeletonCard data-variant={variant}>
        <SkeletonImage />
        <SkeletonBody>
          <SkeletonLine $width='72%' $height={12} />
          <SkeletonLine $width='95%' $height={10} />
          <SkeletonLine $width='45%' $height={10} />
        </SkeletonBody>
      </SkeletonCard>
    </SkeletonStage>
  )
}

const LoadingMessage = ({ tick = 0 }) => {
  const index = tick % LOADING_MESSAGES.length

  return (
    <Box aria-live='polite' aria-atomic='true'>
      <FadeIn key={index}>
        <Text
          css={theme({
            color: 'black50',
            fontSize: 1,
            fontFamily: 'sans',
            textAlign: 'center'
          })}
        >
          {LOADING_MESSAGES[index]}
        </Text>
      </FadeIn>
    </Box>
  )
}

export const LoadingState = () => {
  const [tick, setTick] = useState(0)

  useEffect(() => {
    const id = setInterval(() => setTick(t => t + 1), LOADING_TICK_MS)
    return () => clearInterval(id)
  }, [])

  return (
    <>
      <SkeletonLoader tick={tick} />
      <LoadingMessage tick={tick} />
    </>
  )
}
