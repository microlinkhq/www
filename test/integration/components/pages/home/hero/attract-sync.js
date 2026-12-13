import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, test } from 'vitest'

const heroDir = path.join(process.cwd(), 'src/components/pages/home/hero')
const read = file => fs.readFileSync(path.join(heroDir, file), 'utf8')

const hero = read('index.js')
const attract = read('use-attract-cycle.js')
const resultPanel = read('result-panel.js')

describe('the typing demo keeps the output in step with the prompt', () => {
  test('the search demo answers from the bundled example, not the API', () => {
    const run = read('use-run-request.js')
    const searchBranch = run.slice(
      run.indexOf("if (snapshot.vertical === 'search')"),
      run.indexOf('const opts = ')
    )
    expect(searchBranch).toContain("snapshotKeyFor('search', snapshot.fullUrl)")
    expect(searchBranch).toContain('fetchDemoSnapshot(key)')
    expect(searchBranch).toContain('inlineSearchReq(snapshot)')
    expect(searchBranch).not.toContain('microlink.request')
    const inline = run.slice(
      run.indexOf('const inlineSearchReq'),
      run.indexOf('export const useRunRequest')
    )
    expect(inline).toContain('searchDemoByUrl(snapshot.fullUrl)')
    expect(inline).toContain('results: example.payload')
    expect(inline).not.toContain('microlink.request')
  })

  test('a fully typed prompt runs its own request', () => {
    const pause = attract.slice(attract.indexOf("a.phase = 'pause'"))
    expect(pause.indexOf('onTyped(target)')).toBeGreaterThan(-1)
    expect(pause.indexOf('onTyped(target)')).toBeLessThan(
      pause.indexOf('setTimeout(tick, 2600)')
    )
    expect(hero).toContain('veilSwap(() => {')
    expect(hero).toContain(
      'if (!anim.current.userTook) runRequest(derive(text))'
    )
    expect(hero).toContain('runRequest(derive(text))')
    expect(hero).toContain('onTyped: showTypedPrompt')
  })

  test('the output blurs only while a typed prompt swaps in its result', () => {
    expect(hero).toContain(
      'const outputStale = veiled && !anim.current.userTook'
    )
    expect(hero).not.toContain('dText !== shownPrompt')
    expect(hero).toContain('stale={outputStale}')
    expect(resultPanel).toMatch(/<Veil \$visible=\{stale\}/)
    const veil = resultPanel.slice(
      resultPanel.indexOf('const Veil = styled'),
      resultPanel.indexOf('const Panel = styled')
    )
    expect(veil).toContain('$visible ? 1 : 0')
    expect(veil).toContain('backdrop-filter: blur(')
    expect(veil).toContain('transition: opacity')
    expect(veil).toContain("pointerEvents: 'none'")
  })
})
