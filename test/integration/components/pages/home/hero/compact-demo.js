import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, test } from 'vitest'

const heroDir = path.join(process.cwd(), 'src/components/pages/home/hero')
const read = file => fs.readFileSync(path.join(heroDir, file), 'utf8')

const hero = read('index.js')
const composer = read('composer.js')
const resultPanel = read('result-panel.js')
const resultBody = read('result-body.js')

const composerMarkup = composer.slice(composer.indexOf('<Composer>'))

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

  test('the composer is the address bar of the result browser', () => {
    const panel = hero.indexOf(
      '<ResultPanel tab={dTab} setTab={setDTab} req={req}>'
    )
    const composerAt = hero.indexOf('<HeroComposer')
    const panelEnd = hero.indexOf('</ResultPanel>')
    expect(panel).toBeGreaterThan(-1)
    expect(panel).toBeLessThan(composerAt)
    expect(composerAt).toBeLessThan(panelEnd)
    expect(composer.indexOf('<AddressRow>')).toBeLessThan(
      composer.indexOf('<Composer>')
    )
  })

  test('tabs sit above the address bar and the output below it', () => {
    const shell = resultPanel.slice(
      resultPanel.indexOf('export const ResultPanel')
    )
    const header = shell.indexOf('<ResultHeader')
    const address = shell.indexOf('{children}')
    const body = shell.indexOf('<ResultBody')
    expect(header).toBeGreaterThan(-1)
    expect(header).toBeLessThan(address)
    expect(address).toBeLessThan(body)
  })

  test('the panel lets the product menu overflow and clips only the output', () => {
    const panelStyles = resultPanel.slice(
      resultPanel.indexOf('const Panel = styled'),
      resultPanel.indexOf('`', resultPanel.indexOf('const Panel = styled') + 30)
    )
    expect(panelStyles).not.toContain('overflow')
    expect(resultBody).toMatch(
      /const Viewport = styled\.div`[\s\S]*?overflow: 'hidden'/
    )
  })
})
