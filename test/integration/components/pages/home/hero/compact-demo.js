import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, test } from 'vitest'

const heroDir = path.join(process.cwd(), 'src/components/pages/home/hero')
const read = file => fs.readFileSync(path.join(heroDir, file), 'utf8')

const hero = read('index.js')
const composer = read('composer.js')
const resultPanel = read('result-panel.js')

const composerMarkup = composer.slice(composer.indexOf('  <Composer>'))

describe('home hero demo stays compact', () => {
  test('picker, editor and run button share one composer row', () => {
    const picker = composerMarkup.indexOf('<PickerSlot>')
    const editor = composerMarkup.indexOf('<ComposerEditor')
    const run = composerMarkup.indexOf('<RunButton')
    expect(picker).toBeGreaterThan(-1)
    expect(picker).toBeLessThan(editor)
    expect(editor).toBeLessThan(run)
    expect(composerMarkup).not.toContain('<Flex')
  })

  test('there is no example chip row and no standalone status line', () => {
    expect(hero).not.toContain('ExampleChips')
    expect(hero).not.toContain('StatusLine')
    expect(fs.existsSync(path.join(heroDir, 'example-chips.js'))).toBe(false)
  })

  test('the request status lives in the result panel header', () => {
    expect(resultPanel).toContain('<PanelStatus req={req} />')
  })
})
