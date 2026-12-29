import React from 'react'
import { describe, expect, test, vi } from 'vitest'

import AgentHero from '../../../../../../src/components/pages/home/agent-hero/index?css-prop'
import { styledTree } from '../../../../../utils/styled-tree'

vi.mock('components/pages/home/agent-hero/alone-view', () =>
  import('components/pages/home/agent-hero/alone-view?css-prop')
)

const hero = styledTree(<AgentHero />)

describe('the agent hero columns', () => {
  test('the chat starts level with the headline instead of centring on the copy', () => {
    const columns = hero.byLabel('AI agent demo').parentNode
    expect(hero.styleOf(columns)).toContain('align-items:start')
  })
})
