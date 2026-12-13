import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, test } from 'vitest'

const read = file =>
  fs.readFileSync(
    path.join(process.cwd(), 'src/components/pages/home/hero', file),
    'utf8'
  )

const hero = read('index.js')
const actions = read('actions.js')
const headline = read('headline.js')

describe('home hero is agent-first', () => {
  test('the headline names agents', () => {
    expect(headline).toMatch(
      /Let agents <GlintHeading forwardedAs='span'>use the web<\/GlintHeading>/
    )
  })

  test('the headline stays on one line on phones', () => {
    expect(headline).not.toContain('LineBreak')
    expect(headline).toContain('const HERO_HEADLINE_FONT_SIZE = [3, 4, 5, 5]')
    expect(headline).toContain('<OneLineHeading variant={null}>')
  })

  test('the hero renders the signup actions, and the agent prompt is a result tab', () => {
    expect(hero).toContain('<HeroActions />')
    expect(hero).not.toContain('AgentConnect')
    const tabs = fs.readFileSync(
      path.join(process.cwd(), 'src/components/pages/home/hero/tab-bar.js'),
      'utf8'
    )
    expect(tabs).toContain("{ key: 'prompt', label: 'Prompt' }")
  })

  test('the hero opens on the headline, with no badge above it', () => {
    expect(hero).not.toContain('HeroBadge')
    expect(
      fs.existsSync(
        path.join(process.cwd(), 'src/components/pages/home/hero/badge.js')
      )
    ).toBe(false)
  })

  test('the primary CTA is a featured, navigating Start for free Button', () => {
    expect(actions).toMatch(
      /<SignupLink\s+component=\{Button\}\s+as='a'\s+variant='featured'\s+cta='home:hero'\s*>\s*Start for free/
    )
  })

  test('the secondary action is the connect menu, not a second button', () => {
    expect(actions).toContain('<ConnectMenu />')
    expect(actions).not.toContain('ArrowLink')
  })
})
