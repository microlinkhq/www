import React from 'react'

import Box from 'components/elements/Box'
import Container from 'components/elements/Container'
import Subhead from 'components/elements/Subhead'
import Text from 'components/elements/Text'
import { SECTION_VERTICAL_SPACING, theme } from 'theme'

import { Reveal } from './reveal'
import { UseCaseList } from './use-case-list'
import { USE_CASES } from '../../../helpers/integrations-manifest'

const LIST_MAX_WIDTH = '1200px'

export const Tasks = () => (
  <Container
    as='section'
    id='tasks'
    css={theme({
      alignItems: 'center',
      maxWidth: LIST_MAX_WIDTH,
      py: SECTION_VERTICAL_SPACING,
      px: [3, 3, 4, 4]
    })}
  >
    <Reveal>
      <Subhead>
        {USE_CASES.length} use cases for the Microlink MCP connector
      </Subhead>
    </Reveal>
    <Text css={theme({ m: 0, mt: 3, color: 'black60', textAlign: 'center' })}>
      Click a line to copy it as a prompt.
    </Text>
    <Box css={theme({ mt: 5, width: '100%' })}>
      <UseCaseList useCases={USE_CASES} />
    </Box>
  </Container>
)
