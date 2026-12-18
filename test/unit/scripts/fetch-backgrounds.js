import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

import { describe, expect, test } from 'vitest'

import {
  copyBackground,
  librariesOf,
  localRegistry,
  runWhenDirect,
  withReact
} from '../../../scripts/fetch-backgrounds'

describe('fetch backgrounds', () => {
  test('fetches only when this file is the program', () => {
    const current = {}
    const ran = { direct: 0, imported: 0 }
    runWhenDirect(current, current, () => {
      ran.direct += 1
    })
    runWhenDirect(undefined, current, () => {
      ran.imported += 1
    })
    expect(ran).toEqual({ direct: 1, imported: 0 })
  })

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
    expect(withReact('"use client"\nconst a = 1')).toBe(
      "import React from 'react'\nconst a = 1"
    )
    expect(withReact("'use client'\nconst a = 1")).toBe(
      "import React from 'react'\nconst a = 1"
    )
    expect(withReact("import React from 'react'")).toBe(
      "import React from 'react'"
    )
  })

  test('copies installed backgrounds and skips one with a missing library', () => {
    const from = fs.mkdtempSync(path.join(os.tmpdir(), 'background-src-'))
    const kept = fs.mkdtempSync(path.join(os.tmpdir(), 'background-kept-'))
    const skipped = path.join(
      fs.mkdtempSync(path.join(os.tmpdir(), 'background-skipped-')),
      'Missing'
    )
    try {
      fs.writeFileSync(path.join(from, 'Silk.jsx'), 'const a = 1\n')
      fs.writeFileSync(path.join(from, 'Silk.css'), '.a { color: red }\n')
      expect(copyBackground(from, kept)).toBe(true)
      expect(fs.readFileSync(path.join(kept, 'Silk.js'), 'utf8')).toBe(
        "import React from 'react'\nconst a = 1\n"
      )
      expect(fs.readFileSync(path.join(kept, 'Silk.css'), 'utf8')).toBe(
        '.a { color: red }\n'
      )

      fs.writeFileSync(
        path.join(from, 'Missing.jsx'),
        "import fs from 'fs'\nimport missing from 'package-not-installed-xyz'\n"
      )
      expect(copyBackground(from, skipped)).toBe(false)
      expect(fs.existsSync(skipped)).toBe(false)
    } finally {
      fs.rmSync(from, { recursive: true, force: true })
      fs.rmSync(kept, { recursive: true, force: true })
      fs.rmSync(path.dirname(skipped), { recursive: true, force: true })
    }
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
