import React, { useState, useCallback } from 'react'
import { SECTION_VERTICAL_SPACING, theme, shadows } from 'theme'
import Box from 'components/elements/Box'
import Container from 'components/elements/Container'
import Flex from 'components/elements/Flex'
import LineBreak from 'components/elements/LineBreak'
import {
  ReactCompareSlider,
  ReactCompareSliderImage
} from 'react-compare-slider'
import { ApiUrlBar } from 'components/patterns/ApiUrlBar'
import { CapabilityList } from 'components/patterns/CapabilityList'
import { STORY_LAYOUT } from 'components/patterns/ProductStory/shared'
import Subhead from 'components/elements/Subhead'
import { ACCENT } from './shared'

const CAPABILITIES = [
  {
    icon: (
      <svg
        width='20'
        height='20'
        viewBox='0 0 24 24'
        fill='none'
        stroke='currentColor'
        strokeWidth='2'
        strokeLinecap='round'
        strokeLinejoin='round'
        aria-hidden='true'
      >
        <rect x='2' y='3' width='20' height='14' rx='2' ry='2' />
        <path d='M8 21h8M12 17v4' />
      </svg>
    ),
    title: 'Any paper size, any orientation',
    description:
      'Generate PDFs in A0 to A6, Letter, Legal, or Tabloid. Switch between portrait and landscape with a single API parameter.'
  },
  {
    icon: (
      <svg
        width='20'
        height='20'
        viewBox='0 0 24 24'
        fill='none'
        stroke='currentColor'
        strokeWidth='2'
        strokeLinecap='round'
        strokeLinejoin='round'
        aria-hidden='true'
      >
        <path d='M16 2H8a2 2 0 00-2 2v12a2 2 0 002 2h8a2 2 0 002-2V4a2 2 0 00-2-2z' />
        <path d='M6 6H5a2 2 0 00-2 2v12a2 2 0 002 2h8a2 2 0 002-2v-1' />
      </svg>
    ),
    title: 'Word, Excel and PowerPoint too',
    description:
      'Point the same pdf parameter at a .docx, .xlsx or .pptx URL and get the document back as a PDF, printed through HTML: the text, not the original page layout.'
  },
  {
    icon: (
      <svg
        width='20'
        height='20'
        viewBox='0 0 24 24'
        fill='none'
        stroke='currentColor'
        strokeWidth='2'
        strokeLinecap='round'
        strokeLinejoin='round'
        aria-hidden='true'
      >
        <path d='M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 002 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0022 16z' />
        <polyline points='3.27 6.96 12 12.01 20.73 6.96' />
        <line x1='12' y1='22.08' x2='12' y2='12' />
      </svg>
    ),
    title: 'Exact margins',
    description:
      'Custom margin control in cm, mm, or px. Fine-tune document spacing for professional reports, invoices, and compliance documentation.'
  },
  {
    icon: (
      <svg
        width='20'
        height='20'
        viewBox='0 0 24 24'
        fill='none'
        stroke='currentColor'
        strokeWidth='2'
        strokeLinecap='round'
        strokeLinejoin='round'
        aria-hidden='true'
      >
        <path d='M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z' />
        <polyline points='14 2 14 8 20 8' />
        <line x1='16' y1='13' x2='8' y2='13' />
        <line x1='16' y1='17' x2='8' y2='17' />
        <polyline points='10 9 9 9 8 9' />
      </svg>
    ),
    title: 'Screen & print media types',
    description:
      'Choose between screen and print CSS media types. Capture the web layout as-is or switch to print stylesheets for clean, optimized PDF output.'
  },
  {
    icon: (
      <svg
        width='20'
        height='20'
        viewBox='0 0 24 24'
        fill='none'
        stroke='currentColor'
        strokeWidth='2'
        strokeLinecap='round'
        strokeLinejoin='round'
        aria-hidden='true'
      >
        <path d='M14.7 6.3a1 1 0 000 1.4l1.6 1.6a1 1 0 001.4 0l3.77-3.77a6 6 0 01-7.94 7.94l-6.91 6.91a2.12 2.12 0 01-3-3l6.91-6.91a6 6 0 017.94-7.94l-3.76 3.76z' />
      </svg>
    ),
    title: 'Browser control',
    description:
      'Inject CSS, execute JavaScript, click elements, scroll, and wait for selectors before PDF generation.'
  },
  {
    icon: (
      <svg
        width='20'
        height='20'
        viewBox='0 0 24 24'
        fill='none'
        stroke='currentColor'
        strokeWidth='2'
        strokeLinecap='round'
        strokeLinejoin='round'
        aria-hidden='true'
      >
        <polyline points='16 18 22 12 16 6' />
        <polyline points='8 6 2 12 8 18' />
      </svg>
    ),
    title: 'Simple REST integration',
    description:
      'A single REST endpoint that works from any language or framework. No SDK required: one HTTP call with the URL of the page to turn into a PDF.'
  }
]

const API_URLS = {
  screen:
    'https://api.microlink.io?pdf&url=https://developer.mozilla.org/Printing&mediaType=screen',
  print:
    'https://api.microlink.io?pdf&url=https://developer.mozilla.org/Printing&mediaType=print'
}

export const Capabilities = () => {
  const [mediaType, setMediaType] = useState('screen')

  const handlePositionChange = useCallback(position => {
    setMediaType(position < 51 ? 'print' : 'screen')
  }, [])

  return (
    <Container
      id='capabilities'
      as='section'
      css={theme({
        alignItems: 'center',
        maxWidth: '100%',
        bg: 'pinky',
        px: [3, 3, 4, 5],
        py: SECTION_VERTICAL_SPACING
      })}
    >
      <Flex
        css={theme({
          width: '100%',
          maxWidth: STORY_LAYOUT.maxWidth,
          mx: 'auto',
          flexDirection: ['column', 'column', 'column', 'row'],
          alignItems: ['center', 'center', 'center', 'stretch'],
          gap: [4, 4, 5, STORY_LAYOUT.gap[3]]
        })}
      >
        <Flex
          css={theme({
            width: ['100%', '100%', '100%', STORY_LAYOUT.mainWidth],
            pt: [4, 4, 5, 0],
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            gap: [3, 3, 4, 4]
          })}
        >
          <Box
            css={[
              theme({
                width: ['100%', '100%', '80%', '100%'],
                borderRadius: 3,
                overflow: 'hidden',
                boxShadow: `${shadows[3]}`,
                lineHeight: 0
              }),
              {
                '& img': { display: 'block', width: '100%', height: 'auto' }
              }
            ]}
          >
            <ReactCompareSlider
              onPositionChange={handlePositionChange}
              itemOne={
                <ReactCompareSliderImage
                  src='/images/pdf-example-screen.jpg'
                  alt='PDF generated with mediaType=screen, keeping the web layout'
                />
              }
              itemTwo={
                <ReactCompareSliderImage
                  src='/images/pdf-example-print.jpg'
                  alt='PDF generated with mediaType=print, using the print layout'
                />
              }
            />
            <ApiUrlBar url={API_URLS[mediaType]} className='pdf-api-bar'>
              https://api.microlink.io?pdf&url=https://developer.mozilla.org
              <strong css={theme({ color: 'black' })}>
                &mediaType={mediaType}
              </strong>
            </ApiUrlBar>
          </Box>
        </Flex>
        <Flex
          css={theme({
            flexDirection: 'column',
            width: ['100%', '100%', '100%', STORY_LAYOUT.secondaryWidth],
            justifyContent: 'center',
            alignItems: ['center', 'center', 'center', 'flex-start'],
            gap: [3, 3, 4, 4]
          })}
        >
          <Subhead
            css={theme({
              textAlign: ['center', 'center', 'center', 'left'],
              width: '100%'
            })}
          >
            Everything you need,
            <LineBreak />
            <span css={{ color: ACCENT }}>one API call away</span>
          </Subhead>
          <CapabilityList items={CAPABILITIES} accent={ACCENT} wrapOnTablet />
        </Flex>
      </Flex>
    </Container>
  )
}
