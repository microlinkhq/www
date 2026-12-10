import React from 'react'
import { expect, test, vi } from 'vitest'

import { renderMarkup } from '../../../../utils/render-markup'

const received = vi.hoisted(() => [])

vi.mock('components/elements/CodeEditor/CodeEditor', () => ({
  default: ({ ActionComponent }) => {
    received.push(ActionComponent)
    return null
  }
}))

const { default: MultiCodeEditor } = await import(
  '../../../../../src/components/patterns/MultiCodeEditor/MultiCodeEditor'
)

test('the header actions keep their identity, so a language change does not remount them', () => {
  renderMarkup(<MultiCodeEditor languages={{ Express: 'a', Fastify: 'b' }} />)
  renderMarkup(<MultiCodeEditor languages={{ Hono: 'c', NestJS: 'd' }} />)
  expect(received).toHaveLength(2)
  expect(received[0]).toBe(received[1])
})
