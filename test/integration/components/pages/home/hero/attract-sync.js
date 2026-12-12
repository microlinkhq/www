import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, test } from 'vitest'

import heroDemoRequests from '../../../../../../src/components/pages/home/hero-demo-requests'
import {
  CYCLE,
  parseLocal
} from '../../../../../../src/components/pages/home/hero/constants'

const heroDir = path.join(process.cwd(), 'src/components/pages/home/hero')
const read = file => fs.readFileSync(path.join(heroDir, file), 'utf8')

const hero = read('index.js')
const attract = read('use-attract-cycle.js')
const resultPanel = read('result-panel.js')

describe('the typing demo keeps the output in step with the prompt', () => {
  test('every typed prompt has a bundled snapshot, so cycling never calls the API', () => {
    CYCLE.forEach(text => {
      const { vertical } = parseLocal(text)
      expect(heroDemoRequests.SNAPSHOT_URLS[vertical]).toBeTruthy()
      expect(
        fs.existsSync(
          path.join(process.cwd(), `static/data/hero-demo/${vertical}.json`)
        )
      ).toBe(true)
    })
    expect(CYCLE.some(text => parseLocal(text).vertical === 'lighthouse')).toBe(
      false
    )
  })

  test('a fully typed prompt runs its own request', () => {
    const pause = attract.slice(attract.indexOf("a.phase = 'pause'"))
    expect(pause.indexOf('onTyped(target)')).toBeGreaterThan(-1)
    expect(pause.indexOf('onTyped(target)')).toBeLessThan(
      pause.indexOf('setTimeout(tick, 2600)')
    )
    expect(hero).toContain('setShownPrompt(text)')
    expect(hero).toContain('runRequest(derive(text))')
    expect(hero).toContain('onTyped: showTypedPrompt')
  })

  test('the output blurs while the prompt and the shown result differ', () => {
    expect(hero).toContain(
      'const outputStale = !anim.current.userTook && dText !== shownPrompt'
    )
    expect(hero).toContain('stale={outputStale}')
    expect(resultPanel).toMatch(/<Veil \$visible=\{stale\}/)
    const veil = resultPanel.slice(
      resultPanel.indexOf('const Veil = styled'),
      resultPanel.indexOf('const TabsDock = styled')
    )
    expect(veil).toContain('backdrop-filter: blur(')
    expect(veil).toContain('transition: opacity')
    expect(veil).toContain("pointerEvents: 'none'")
  })
})
