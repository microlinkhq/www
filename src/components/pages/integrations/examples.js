import React, { useMemo, useState } from 'react'

import Box from 'components/elements/Box'
import { SegmentedControl } from 'components/elements/SegmentedControl/SegmentedControl'
import Container from 'components/elements/Container'
import Subhead from 'components/elements/Subhead'
import Caption from 'components/patterns/Caption/Caption'
import { layout, SECTION_VERTICAL_SPACING, theme } from 'theme'

import { ExampleCard } from './example-card'
import { EXAMPLES, TOOLS } from './examples-data'
import { examplesCss } from './examples-css'

const ALL_TOOLS = 'all'

const ToolDot = ({ accent }) => (
  <Box
    as='span'
    aria-hidden='true'
    css={theme({ width: '7px', height: '7px', borderRadius: '50%', mr: 1 })}
    style={{ background: accent }}
  />
)

export const TOOL_FILTER_OPTIONS = [
  { value: ALL_TOOLS, label: 'All' },
  ...TOOLS.map(({ tool, accent }) => ({
    value: tool,
    label: tool,
    icon: <ToolDot accent={accent} />
  }))
]

const ExamplesGrid = () => {
  const [active, setActive] = useState(ALL_TOOLS)

  const visible = useMemo(
    () =>
      active === ALL_TOOLS
        ? EXAMPLES.filter(e => !e.hidden)
        : EXAMPLES.filter(e => e.tool === active),
    [active]
  )

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: examplesCss }} />
      <Box css={theme({ mt: 4, mb: 2, maxWidth: '100%' })}>
        <SegmentedControl
          scrollable
          name='Filter examples by tool'
          options={TOOL_FILTER_OPTIONS}
          value={active}
          onChange={setActive}
        />
      </Box>
      <Box
        css={theme({
          display: 'grid',
          gridTemplateColumns: ['1fr', 'repeat(2, 1fr)', 'repeat(3, 1fr)'],
          gap: ['14px', 3, '18px'],
          mt: '12px'
        })}
      >
        {visible.map((example, i) => (
          <ExampleCard
            key={`${active}-${example.prompt}`}
            example={example}
            delay={i * 35}
          />
        ))}
      </Box>
    </>
  )
}

export const Examples = () => (
  <Box
    as='section'
    id='examples'
    css={theme({
      bg: 'pinky',
      py: SECTION_VERTICAL_SPACING,
      borderTop: 1,
      borderTopColor: 'black10',
      borderBottom: 1,
      borderBottomColor: 'black10'
    })}
  >
    <Container
      css={theme({
        pt: 0,
        alignItems: 'center',
        maxWidth: [layout.normal, layout.normal, layout.large, layout.large],
        px: 4
      })}
    >
      <Subhead variant='gradient'>Unlock the web for your agents</Subhead>
      <Caption
        css={theme({
          pt: [3, 3, 4, 4],
          maxWidth: [layout.small, layout.small, layout.normal, layout.normal]
        })}
      >
        Even behind bot detection, cookie walls, and ads.
      </Caption>
      <ExamplesGrid />
    </Container>
  </Box>
)
