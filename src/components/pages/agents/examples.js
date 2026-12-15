import React, { useCallback, useMemo, useState } from 'react'

import Box from 'components/elements/Box'
import Container from 'components/elements/Container'
import Subhead from 'components/elements/Subhead'
import Caption from 'components/patterns/Caption/Caption'
import { layout, SECTION_VERTICAL_SPACING, theme } from 'theme'

import { ExampleCard } from './example-card'
import { EXAMPLES, TOOLS } from './examples-data'
import { examplesCss } from './examples-css'

const ExamplesGrid = () => {
  const [active, setActive] = useState('all')
  const handlePillClick = useCallback(e => {
    const tool = e.currentTarget.dataset.tool
    setActive(curr => (curr === tool ? 'all' : tool))
  }, [])

  const visible = useMemo(
    () =>
      active === 'all'
        ? EXAMPLES.filter(e => !e.hidden)
        : EXAMPLES.filter(e => e.tool === active),
    [active]
  )

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: examplesCss }} />
      <Box
        css={theme({
          display: 'grid',
          gridTemplateColumns: [
            'repeat(2, 1fr)',
            'repeat(3, 1fr)',
            'repeat(5, 1fr)'
          ],
          gap: '8px',
          mt: '32px',
          mb: '8px'
        })}
      >
        {TOOLS.map(({ tool, accent }) => (
          <button
            type='button'
            key={tool}
            data-tool={tool}
            className={`ex-pill${active === tool ? ' active' : ''}`}
            style={{ '--pill-accent': accent, '--pill-bg': `${accent}14` }}
            onClick={handlePillClick}
          >
            <span className='ex-pill-dot' />
            {tool}
          </button>
        ))}
      </Box>
      <Box
        css={theme({
          display: 'grid',
          gridTemplateColumns: ['1fr', 'repeat(2, 1fr)', 'repeat(3, 1fr)'],
          gap: ['14px', '16px', '18px'],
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
        px: [4, 4, 4, 4]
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
