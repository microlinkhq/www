import { describe, expect, test } from 'vitest'

import {
  COMPOSITE,
  FIELD
} from '../../../../src/components/patterns/Silk/shaders'

describe('silk shaders', () => {
  test('the field skips a dead wave and the composite keeps its light branches', () => {
    expect(FIELD).toContain('if (wave.w <= 0.0) continue;')
    expect(COMPOSITE).toContain('if (uGlow > 0.0)')
    expect(COMPOSITE).toContain('if (uLightMode > 0.5)')
    expect(COMPOSITE).toContain('if (edge > 0.0)')
    expect(COMPOSITE.match(/uDepth > 0\.0 \?/g)).toHaveLength(2)
  })
})
