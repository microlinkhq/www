import React from 'react'
import { SECTION_VERTICAL_SPACING, layout, theme } from 'theme'
import Box from 'components/elements/Box'
import CodeEditor from 'components/elements/CodeEditor/CodeEditor'
import Subhead from 'components/elements/Subhead'
import Text from 'components/elements/Text'
import Caption from 'components/patterns/Caption/Caption'

const EmbedSnippets = ({ id, title, caption, snippets }) => (
  <Box
    as='section'
    id={id}
    css={theme({
      py: SECTION_VERTICAL_SPACING,
      px: [3, 3, 0, 0],
      width: '100%',
      maxWidth: layout.normal,
      mx: 'auto'
    })}
  >
    <Subhead>{title}</Subhead>
    <Caption forwardedAs='p' css={theme({ pt: [3, 3, 4, 4], px: [2, 0] })}>
      {caption}
    </Caption>
    <Box
      css={theme({
        display: 'grid',
        gap: [4, 4, 5, 5],
        pt: [4, 4, 5, 5]
      })}
    >
      {snippets.map(({ heading, description, language, code }) => (
        <Box key={heading} css={theme({ minWidth: 0, textAlign: 'left' })}>
          <Text
            as='h3'
            css={theme({ fontWeight: 'bold', color: 'black80', pb: 2 })}
          >
            {heading}
          </Text>
          <Text css={theme({ color: 'black60', pb: 3 })}>{description}</Text>
          <Box
            css={theme({
              borderRadius: 3,
              border: 1,
              borderColor: 'black05',
              overflow: 'hidden'
            })}
          >
            <CodeEditor autoHeight language={language} title={heading}>
              {code}
            </CodeEditor>
          </Box>
        </Box>
      ))}
    </Box>
  </Box>
)

export default EmbedSnippets
