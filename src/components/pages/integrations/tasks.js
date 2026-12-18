import React from 'react'

import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import Subhead from 'components/elements/Subhead'
import { SECTION_VERTICAL_SPACING, theme } from 'theme'

import { Reveal } from './reveal'
import { TASK_ROWS } from './tasks-data'
import { TasksMarquee } from './tasks-marquee'

export const Tasks = () => (
  <Flex
    as='section'
    id='tasks'
    css={theme({
      flexDirection: 'column',
      alignItems: 'center',
      py: SECTION_VERTICAL_SPACING
    })}
  >
    <Reveal>
      <Subhead css={theme({ px: 4 })}>
        What you can do with Microlink and AI
      </Subhead>
    </Reveal>
    <Box css={theme({ mt: 5, width: '100%', minWidth: 0 })}>
      <TasksMarquee rows={TASK_ROWS} />
    </Box>
  </Flex>
)
