import { theme } from 'theme'
import React from 'react'
import { Check, Clipboard, Download, ExternalLink } from 'lucide-react'

import Box from 'components/elements/Box'
import Caps from 'components/elements/Caps'
import Flex from 'components/elements/Flex'
import PdfViewer from 'components/elements/PdfViewer/PdfViewer'

import {
  ActionButton,
  FadeIn
} from 'components/patterns/Tools/preview-display-states'

export const PdfPreview = ({
  previewPdf,
  copied,
  downloaded,
  handleCopy,
  handleDownload,
  ClipboardComponent
}) => (
  <>
    <FadeIn
      key='preview'
      css={theme({
        display: 'flex',
        flexDirection: 'column',
        height: '100%'
      })}
    >
      <Box
        css={theme({
          flex: 1,
          position: 'relative',
          minHeight: ['400px', '500px', '650px'],
          maxHeight: ['60vh', '750px', '750px']
        })}
      >
        <PdfViewer
          src={previewPdf.url}
          showToolbar
          style={{
            width: '100%',
            height: '100%',
            display: 'block',
            minHeight: 'inherit'
          }}
        />
      </Box>

      <Flex
        css={theme({
          p: 3,
          gap: 2,
          borderTop: 1,
          borderColor: 'black05',
          bg: 'white',
          flexWrap: 'wrap'
        })}
      >
        <ActionButton
          role='button'
          tabIndex={0}
          onClick={handleDownload}
          css={theme({
            bg: 'black',
            color: 'white',
            _hover: { bg: 'black80' }
          })}
        >
          {downloaded ? <Check size={15} /> : <Download size={15} />}
          <Caps css={theme({ fontSize: 0 })}>
            {downloaded ? 'Saving' : 'Download'}
          </Caps>
        </ActionButton>

        <ActionButton
          as='button'
          type='button'
          onClick={handleCopy}
          css={theme({
            bg: 'white',
            color: 'black80',
            border: 1,
            borderColor: 'black10',
            width: '100%',
            _hover: { bg: 'gray1', borderColor: 'black20' }
          })}
        >
          {copied ? <Check size={15} /> : <Clipboard size={15} />}
          <Caps css={theme({ fontSize: 0 })}>
            {copied ? 'Copied' : 'Copy URL'}
          </Caps>
        </ActionButton>

        <ActionButton
          href={previewPdf.url}
          target='_blank'
          rel='noopener noreferrer'
          aria-label='Open PDF in new tab'
          css={theme({
            bg: 'white',
            color: 'black80',
            border: 1,
            borderColor: 'black10',
            _hover: { bg: 'gray1', borderColor: 'black20' }
          })}
        >
          <ExternalLink size={15} />
          <Caps css={theme({ fontSize: 0 })}>Open</Caps>
        </ActionButton>
      </Flex>
    </FadeIn>
    <ClipboardComponent />
  </>
)
