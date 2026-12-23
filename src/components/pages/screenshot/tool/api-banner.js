import { borders, colors, theme, SECTION_VERTICAL_SPACING } from 'theme'
import React from 'react'

import Flex from 'components/elements/Flex'
import { Link } from 'components/elements/Link'
import Subhead from 'components/elements/Subhead'

import Block from 'components/patterns/Block/Block'

const BACKGROUNDS = {
  pink: `radial-gradient(
        circle at center right,
        #850ba7 0%,
        #850ba7 48%,
        #a31b91 48%,
        #a31b91 52%,
        #c12a78 52%,
        #c12a78 65%,
        #df3a61 65%,
        #df3a61 79%,
        #fd494a 79%,
        #fd494a 100%
      )`,
  blue: `radial-gradient(
        circle at center right,
        #1d1f4f 0%,
        #1d1f4f 48%,
        #272a73 48%,
        #272a73 52%,
        #303597 52%,
        #303597 65%,
        #3940bb 65%,
        #3940bb 79%,
        #3e55ff 79%,
        #3e55ff 100%
      )`
}

export const ApiBannerImage = ({ alt }) => (
  <img
    css={theme({
      width: ['300px', '500px', '700px', '900px']
    })}
    src='/images/screenshot-tool-landing.png'
    alt={alt}
  />
)

export const ApiBannerPicture = ({ children }) => (
  <Flex
    css={theme({
      pt: [4, 4, 5, 5],
      justifyContent: 'center',
      alignItems: 'flex-start',
      maxHeight: ['200px', '300px', '400px', '650px'],
      overflow: 'hidden'
    })}
    style={{ fontVariantNumeric: 'tabular-nums' }}
  >
    {children}
  </Flex>
)

const LinkedScreenshotPicture = ({ alt }) => (
  <ApiBannerPicture>
    <Link href='/screenshot' aria-label='Microlink Screenshot API'>
      <ApiBannerImage alt={alt} />
    </Link>
  </ApiBannerPicture>
)

export const ApiBanner = ({
  title,
  highlight = 'for developers',
  background = 'pink',
  imageAlt,
  children = <LinkedScreenshotPicture alt={imageAlt} />
}) => (
  <Block
    forwardedAs='section'
    id='pricing'
    flexDirection='column'
    css={theme({
      px: 4,
      maxHeight: '800px',
      py: SECTION_VERTICAL_SPACING,
      width: '100%',
      overflow: 'hidden',
      backgroundImage: BACKGROUNDS[background],
      borderTop: `${borders[1]} ${colors.white20}`,
      borderBottom: `${borders[1]} ${colors.white20}`
    })}
    blockOne={
      <Flex
        css={{
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center'
        }}
      >
        <Subhead css={theme({ color: 'white' })}>
          {title}{' '}
          <span css={theme({ display: 'block', color: 'white60' })}>
            {highlight}
          </span>
        </Subhead>
      </Flex>
    }
    blockTwo={children}
  />
)
