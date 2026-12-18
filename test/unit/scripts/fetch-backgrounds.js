import { describe, expect, test } from 'vitest'

import {
  librariesOf,
  localRegistry,
  withReact
} from '../../../scripts/fetch-backgrounds'

describe('fetch backgrounds', () => {
  test('lists the libraries a file needs, across lines, without react or local files', () => {
    const source = [
      "import { useRef } from 'react'",
      "import './Silk.css'",
      "import {\n  Mesh\n} from 'ogl'",
      "const three = () => import('three')"
    ].join('\n')
    expect(librariesOf(source)).toEqual(['ogl', 'three'])
  })

  test('adds the React import this site needs, only when it is missing', () => {
    expect(withReact("'use client';\nconst a = 1")).toBe(
      "import React from 'react'\nconst a = 1"
    )
    expect(withReact("import React from 'react'")).toBe(
      "import React from 'react'"
    )
  })

  test('points kept backgrounds at the local copy and empties the rest', () => {
    const registry = [
      "import { DARK_DEMO_BG } from '../../../constants/demoColors.js';",
      "a: () => import('../../../content/Backgrounds/Silk/Silk.jsx'),",
      "b: () => import('../../../content/Backgrounds/Beams/Beams.jsx'),",
      'c: () =>',
      "  import('../../../content/Animations/LaserFlow/LaserFlow.jsx').then(m => ({ default: m.LaserFlow })),"
    ].join('\n')
    expect(localRegistry(registry, new Set(['Silk']))).toBe(
      [
        "const DARK_DEMO_BG = '#060010'",
        "a: () => import('./Backgrounds/Silk/Silk.js'),",
        'b: null,',
        'c: null,'
      ].join('\n')
    )
  })
})
