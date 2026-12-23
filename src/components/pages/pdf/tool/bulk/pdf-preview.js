import { theme } from 'theme'
import React from 'react'
import { Check } from 'lucide-react'

import Box from 'components/elements/Box'
import PdfViewer from 'components/elements/PdfViewer/PdfViewer'

import { ResultActions } from 'components/patterns/Tools/ResultActions'
import { FadeIn } from 'components/patterns/Tools/preview-display-states'

export const PdfPreview = ({
  previewPdf,
  getFileName,
  toClipboard,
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

      <ResultActions
        fileUrl={previewPdf.url}
        getFileName={getFileName}
        openLabel='Open PDF in new tab'
        toClipboard={toClipboard}
        savingIcon={Check}
      />
    </FadeIn>
    <ClipboardComponent />
  </>
)
