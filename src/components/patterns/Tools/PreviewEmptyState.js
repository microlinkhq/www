import { colors, theme } from 'theme'
import React from 'react'
import { Camera } from 'lucide-react'
import Box from 'components/elements/Box'
import Text from 'components/elements/Text'

export const PreviewEmptyState = ({
  icon: Icon = Camera,
  text = 'Enter a URL and click Generate',
  subtext = 'Your screenshot will appear here'
}) => (
  <>
    <Box
      css={theme({
        width: '80px',
        height: '80px',
        borderRadius: '50%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        mb: 3,
        background: 'black025'
      })}
    >
      <Icon size={32} color={colors.black80} />
    </Box>
    <Text css={theme({ color: 'black60', fontSize: 2 })}>{text}</Text>
    <Text css={theme({ color: 'black60', fontSize: 1, pt: 1 })}>{subtext}</Text>
  </>
)
