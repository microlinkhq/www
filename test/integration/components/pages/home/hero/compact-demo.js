import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, test } from 'vitest'

const heroDir = path.join(process.cwd(), 'src/components/pages/home/hero')
const read = file => fs.readFileSync(path.join(heroDir, file), 'utf8')

const hero = read('index.js')
const composer = read('composer.js')
const resultPanel = read('result-panel.js')
const resultBody = read('result-body.js')
const chrome = fs.readFileSync(
  path.join(process.cwd(), 'src/components/patterns/BrowserToolbar/chrome.js'),
  'utf8'
)
const productBrowser = name =>
  fs.readFileSync(
    path.join(process.cwd(), 'src/components/patterns/BrowserToolbar', name),
    'utf8'
  )

const composerMarkup = composer.slice(composer.indexOf('<Composer>'))

describe('home hero demo stays compact', () => {
  test('picker, editor and reload share one address field', () => {
    const picker = composerMarkup.indexOf('<PickerSlot>')
    const editor = composerMarkup.indexOf('<ComposerEditor')
    const reload = composerMarkup.indexOf('<ReloadButton')
    expect(picker).toBeGreaterThan(-1)
    expect(picker).toBeLessThan(editor)
    expect(editor).toBeLessThan(reload)
    expect(composerMarkup).not.toContain('<Flex')
  })

  test('the address bar has back and forward and no featured run button', () => {
    expect(composer).toContain('<NavButtons')
    expect(composer.indexOf('<NavButtons')).toBeLessThan(
      composer.indexOf('<Composer>')
    )
    expect(composer).not.toContain("variant: 'featured'")
    expect(composer).not.toContain('components/elements/Button/Button')
  })

  test('there is no example chip row and no request status copy', () => {
    expect(hero).not.toContain('ExampleChips')
    expect(hero).not.toContain('StatusLine')
    expect(resultPanel).not.toContain('PanelStatus')
    expect(fs.existsSync(path.join(heroDir, 'example-chips.js'))).toBe(false)
    expect(fs.existsSync(path.join(heroDir, 'status-line.js'))).toBe(false)
  })

  test('the composer is the address bar of the result browser', () => {
    const panel = hero.search(
      /<ResultPanel\s+tab=\{dTab\}\s+setTab=\{setDTab\}\s+req=\{req\}/
    )
    const composerAt = hero.indexOf('<HeroComposer')
    const panelEnd = hero.indexOf('</ResultPanel>')
    expect(panel).toBeGreaterThan(-1)
    expect(panel).toBeLessThan(composerAt)
    expect(composerAt).toBeLessThan(panelEnd)
  })

  test('the toolbar holds the address bar and the tabs float over the output', () => {
    const shell = resultPanel.slice(
      resultPanel.indexOf('export const ResultPanel')
    )
    const toolbar = shell.indexOf('<Toolbar>')
    const address = shell.indexOf('{children}')
    const actions = shell.indexOf('<ResultActions')
    const stage = shell.indexOf('<Stage>')
    const body = shell.indexOf('<ResultBody')
    const tabs = shell.indexOf('<ResultTabsDock')
    expect(toolbar).toBeGreaterThan(-1)
    expect(toolbar).toBeLessThan(address)
    expect(address).toBeLessThan(actions)
    expect(actions).toBeLessThan(stage)
    expect(stage).toBeLessThan(body)
    expect(body).toBeLessThan(tabs)
    expect(chrome).toMatch(
      /export const TabsDock = styled\.div`[\s\S]*?position: 'absolute',\s*right:[\s\S]*?bottom:/
    )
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

  test('the output scrolls under the frosted top bar and tab dock', () => {
    const toolbar = resultPanel.slice(
      resultPanel.indexOf('const Toolbar = styled'),
      resultPanel.indexOf('const Stage = styled')
    )
    expect(toolbar).toMatch(/\$\{frosted\}/)
    expect(toolbar).toMatch(/position: 'absolute',\s*top: 0/)
    expect(toolbar).toContain('height: TOOLBAR_HEIGHT')
    expect(chrome).toMatch(
      /export const TabsDock = styled\.div`\s*\$\{frosted\}/
    )
    expect(resultBody).toMatch(
      /&& > \* \{[\s\S]*?pt: `calc\(\$\{TOOLBAR_HEIGHT\}[\s\S]*?pb: DOCK_CLEARANCE/
    )
  })

  test('embedded frames like the PDF viewer fill the panel under the top bar', () => {
    expect(resultBody).toContain("display: 'flow-root'")
    expect(resultBody).toMatch(
      /&& > iframe \{[\s\S]*?p: 0,[\s\S]*?mt: TOOLBAR_HEIGHT,[\s\S]*?height: `calc\(\$\{PANEL_HEIGHT\} - \$\{DOCK_CLEARANCE\}\)`/
    )
  })

  test('product pages draw the same browser from the shared chrome', () => {
    expect(resultPanel).toContain(
      "from 'components/patterns/BrowserToolbar/chrome'"
    )
    expect(composer).toContain(
      "from 'components/patterns/BrowserToolbar/chrome'"
    )
    const toolbar = productBrowser('BrowserToolbar.js')
    expect(toolbar).toMatch(/\.\.\.TOOLBAR_LAYOUT/)
    expect(toolbar).toContain('<NavSlot>')
    expect(productBrowser('BrowserTabs.js')).toContain('<TabsDock>')
    expect(productBrowser('BrowserWindow.js')).toContain('...WINDOW_FRAME')
    const address = productBrowser('AddressBar.js')
    expect(address).toMatch(/\$\{addressField\}/)
    expect(address).toContain('<ReloadButton')
    expect(address).not.toContain('Type any URL')
    expect(productBrowser('TabActions.js')).toContain('styled(HeaderAction)')
  })
})
