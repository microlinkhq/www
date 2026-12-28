import React from 'react'
import styled from 'styled-components'

import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import Text from 'components/elements/Text'
import { Microlink } from 'components/logos'
import { useHover } from 'components/hook/use-hover'
import { Silk } from 'components/patterns/Silk'
import { FREE_PLAN_REQUESTS_PER_DAY } from 'helpers/free-tier'
import { theme, transition } from 'theme'

const SILK_PURPLE = '#5227ff'
const PASS_WIDTH = '440px'
const PASS_ASPECT_RATIO = '1.586'

const Pass = styled(Box)`
  ${theme({
    position: 'relative',
    width: '100%',
    maxWidth: PASS_WIDTH,
    p: [3, 4, 4, 4],
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
    bg: SILK_PURPLE,
    color: 'white',
    borderRadius: 5,
    overflow: 'hidden',
    boxShadow: 4
  })};
  aspect-ratio: ${PASS_ASPECT_RATIO};
  isolation: isolate;
  transform: rotate(-5deg);

  @media (prefers-reduced-motion: no-preference) {
    transition: transform ${transition.long};

    &:hover {
      transform: rotate(-2deg);
    }
  }
`

const Sheen = styled(Silk)`
  ${theme({
    position: 'absolute',
    top: 0,
    left: 0,
    zIndex: -1,
    width: '100%',
    height: '100%'
  })};
`

const LogoTile = styled(Flex)`
  ${theme({
    width: '56px',
    height: '56px',
    p: 2,
    alignItems: 'center',
    justifyContent: 'center',
    bg: 'white',
    borderRadius: 4
  })};
`

export const FreePass = () => {
  const [ref, isHover] = useHover()

  return (
    <Pass ref={ref} aria-hidden='true'>
      <Sheen paused={!isHover} intro={false} color={SILK_PURPLE} dpr={1} />
      <LogoTile>
        <Microlink alt='' />
      </LogoTile>
      <Box>
        <Text
          css={theme({
            fontSize: [3, 3, 4, 4],
            fontWeight: 'bold',
            lineHeight: 0
          })}
        >
          Free pass
        </Text>
        <Text
          css={theme({ pt: 2, fontFamily: 'mono', fontSize: 0, lineHeight: 1 })}
        >
          {FREE_PLAN_REQUESTS_PER_DAY} requests / day
        </Text>
      </Box>
    </Pass>
  )
}
