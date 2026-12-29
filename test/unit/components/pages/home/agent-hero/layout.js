import React from 'react'
import { describe, expect, test } from 'vitest'

import AgentHero from '../../../../../../src/components/pages/home/agent-hero/index'
import { styledTree } from '../../../../../utils/styled-tree'

const hero = styledTree(<AgentHero />)

describe('the agent hero columns', () => {
  test('the chat starts level with the headline instead of centring on the copy', () => {
    const columns = hero.byLabel('AI agent demo').parentNode
    expect(hero.styleOf(columns)).toContain('align-items:start')
  })
})
