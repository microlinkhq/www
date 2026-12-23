import React from 'react'
import {
  Camera,
  FileText,
  Funnel,
  Play,
  Printer,
  Search,
  Tag
} from 'lucide-react'

import Box from 'components/elements/Box'
import Flex from 'components/elements/Flex'
import ArrowLink from 'components/patterns/ArrowLink'
import UseCaseSwitcher from 'components/patterns/UseCaseSwitcher'
import { PANELS } from 'components/pages/home/examples-panels'
import { HOME_CONTENT_WIDTH } from 'helpers/content-width'

import { Section, SectionHeader } from 'components/pages/integrations/section'
import { DOCS_URL, REPOSITORY_URL } from 'components/pages/sdk/shared'

import { theme } from 'theme'

const PANEL_ICONS = {
  screenshot: Camera,
  pdf: Printer,
  metadata: Tag,
  markdown: FileText,
  search: Search,
  function: Play,
  extract: Funnel
}

const EXAMPLE_PANELS = PANELS.flatMap(panel => {
  const icon = PANEL_ICONS[panel.id]
  return icon ? [{ ...panel, icon }] : []
})

const Examples = () => (
  <Section id='examples'>
    <SectionHeader
      title='See it run.'
      caption='Real calls, real responses. Switch products without changing shape.'
    />
    <Box
      css={theme({
        maxWidth: HOME_CONTENT_WIDTH,
        mx: 'auto',
        mt: [4, 4, 5, 5],
        width: '100%'
      })}
    >
      <UseCaseSwitcher
        baseId='sdk-examples'
        selectLabel='Choose an example'
        tablistLabel='Examples'
        panels={EXAMPLE_PANELS}
      />
    </Box>
    <Flex
      css={theme({
        pt: [4, 4, 5, 5],
        justifyContent: 'center',
        fontSize: [2, 2, 3, 3]
      })}
    >
      <ArrowLink css={theme({ pr: [2, 4, 4, 4] })} href={DOCS_URL}>
        Read the docs
      </ArrowLink>
      <ArrowLink href={REPOSITORY_URL}>View on GitHub</ArrowLink>
    </Flex>
  </Section>
)

export default Examples
