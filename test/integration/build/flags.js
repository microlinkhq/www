import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { createRequire } from 'node:module'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'

import { PHONE_COUNTRIES } from '../../../src/helpers/email-extractor'

const require = createRequire(import.meta.url)
const { publishFlags } = require('../../../src/build/flags')
const { onPreBootstrap } = require('../../../gatsby-node')

let publicDir
beforeEach(() => {
  publicDir = fs.mkdtempSync(path.join(os.tmpdir(), 'flags-'))
})
afterEach(() => fs.rmSync(publicDir, { recursive: true }))

test('publishes a flag for every country of the picker', () => {
  publishFlags(publicDir)
  const flags = PHONE_COUNTRIES.map(code =>
    fs.readFileSync(path.join(publicDir, 'images/flags', `${code}.svg`), 'utf8')
  )
  expect(flags.every(svg => svg.startsWith('<svg'))).toBe(true)
})

test('publishes nothing but flags', () => {
  publishFlags(publicDir)
  const published = fs.readdirSync(path.join(publicDir, 'images/flags'))
  expect(published.filter(file => !file.endsWith('.svg'))).toEqual([])
})

test('Gatsby publishes the flags into its public folder', () => {
  const cwd = vi.spyOn(process, 'cwd').mockReturnValue(publicDir)
  onPreBootstrap()
  cwd.mockRestore()
  expect(
    fs.existsSync(path.join(publicDir, 'public/images/flags/ES.svg'))
  ).toBe(true)
})
