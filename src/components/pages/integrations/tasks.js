import React from 'react'

import Box from 'components/elements/Box'
import Container from 'components/elements/Container'
import Subhead from 'components/elements/Subhead'
import { SECTION_VERTICAL_SPACING, theme } from 'theme'

import { Reveal } from './reveal'
import { UseCaseList } from './use-case-list'
import { USE_CASES } from './use-cases-data'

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
    <Box css={theme({ mt: 5, width: '100%' })}>
      <UseCaseList useCases={USE_CASES} />
    </Box>
  </Container>
)
