import React from 'react'
import { theme } from 'theme'
import Box from 'components/elements/Box'
import { PdfBrowser } from '../hero/pdf-browser'

const PdfDemo = () => (
  <Box
    css={theme({
      display: 'flex',
      flexDirection: 'column',
      maxWidth: ['100%', '95%', '85%', '100%'],
      width: ['100%', '95%', '85%', '100%'],
      minWidth: 0,
      position: 'relative'
    })}
  >
    <PdfBrowser />
  </Box>
)

export default PdfDemo
