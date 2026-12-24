/* global process */

import { readFileSync } from 'node:fs'
import path from 'node:path'

const TIMESTAMPS_FILENAME = 'git-timestamps-modified.json'

let cachedTimestamps

const loadTimestamps = () => {
  cachedTimestamps ??= JSON.parse(
    readFileSync(path.join(process.cwd(), 'data', TIMESTAMPS_FILENAME), 'utf8')
  )
  return cachedTimestamps
}

const parseGitTimestamp = (value, filepath) => {
  if (!value) {
    throw new Error(`No git timestamp for ${filepath}`)
  }

  const parsedDate = new Date(value)
  if (Number.isNaN(parsedDate.getTime())) {
    throw new Error(`Invalid git timestamp for ${filepath}`)
  }

  return parsedDate.toISOString()
}

const toRepositoryPath = filepath => {
  const relativePath = path.isAbsolute(filepath)
    ? path.relative(process.cwd(), filepath)
    : filepath
  return relativePath.replace(/\\/g, '/')
}

export const getStampedDate = filepath =>
  loadTimestamps()[toRepositoryPath(filepath)]

export const getLastModifiedDate = async filepath => {
  const stamped = getStampedDate(filepath)
  if (stamped) return parseGitTimestamp(stamped, filepath)

  const { default: $ } = await import('tinyspawn')
  const { stdout: value } = await $('git', [
    'log',
    '--max-count=1',
    '--format=%cI',
    '--',
    toRepositoryPath(filepath)
  ])

  if (!value) {
    return new Date().toISOString()
  }

  return parseGitTimestamp(value, filepath)
}

export const branchName = async () => {
  const { default: $ } = await import('tinyspawn')
  return $('git rev-parse --abbrev-ref HEAD').then(({ stdout }) => stdout)
}

export const mv = async (sourcePath, destinationPath) => {
  const { default: $ } = await import('tinyspawn')
  return $('git', ['mv', '--', sourcePath, destinationPath])
}

export const add = async (...filepaths) => {
  const { default: $ } = await import('tinyspawn')
  const args = filepaths.flat().filter(Boolean)

  if (args.length === 0) return

  return $('git', ['add', '--', ...args])
}
