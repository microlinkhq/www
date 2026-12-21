'use strict'

const path = require('path')
const { readFile, rm } = require('fs/promises')

const MANIFEST_URL =
  'https://raw.githubusercontent.com/microlinkhq/microlink/master/packages/integrations/integrations.json'
const MANIFEST_VERSION = 1
const DIST = path.resolve(__dirname, '../../../data/integrations.json')
const CLIENT_FIELDS = ['id', 'label', 'path', 'copy']
const SITE_ORIGIN = 'https://microlink.io'

const isText = value => typeof value === 'string' && value.trim().length > 0

const fail = reason => {
  throw new Error(`integrations.json from ${MANIFEST_URL}: ${reason}`)
}

const requireText = (value, name) => {
  if (!isText(value)) fail(`${name} is missing`)
}

const requireList = (value, name) => {
  if (!Array.isArray(value) || value.length === 0) fail(`${name} is empty`)
  return value
}

const validateClient = (client, index) => {
  CLIENT_FIELDS.forEach(field =>
    requireText(client?.[field], `clients[${index}].${field}`)
  )
  if (client.path !== `/integrations/${client.id}`) {
    fail(`clients[${index}].path is ${client.path}`)
  }
}

const validateCapability = (capability, index) =>
  requireText(capability?.name, `listing.capabilities[${index}].name`)

const isSiteRoute = href =>
  href.startsWith('/') &&
  URL.canParse(href, SITE_ORIGIN) &&
  new URL(href, SITE_ORIGIN).origin === SITE_ORIGIN

const validateUseCase = (useCase, index, useCases) => {
  requireText(useCase?.text, `useCases[${index}].text`)
  requireText(useCase?.href, `useCases[${index}].href`)
  if (!isSiteRoute(useCase.href)) {
    fail(`useCases[${index}].href is ${useCase.href}`)
  }
  const first = useCases.findIndex(({ text }) => text === useCase.text)
  if (first !== index) {
    fail(`useCases[${index}].text repeats useCases[${first}]`)
  }
}

const validateManifest = manifest => {
  if (manifest?.version !== MANIFEST_VERSION) {
    fail(`version ${manifest?.version}, this site reads ${MANIFEST_VERSION}`)
  }
  requireText(manifest.hub?.copy, 'hub.copy')
  requireText(manifest.listing?.oneLiner, 'listing.oneLiner')
  requireList(manifest.clients, 'clients').forEach(validateClient)
  requireList(manifest.listing.capabilities, 'listing.capabilities').forEach(
    validateCapability
  )
  requireList(manifest.useCases, 'useCases').forEach(validateUseCase)
  return manifest
}

const fetchManifest = async () => {
  const response = await fetch(MANIFEST_URL)
  if (!response.ok) fail(`HTTP ${response.status}`)
  return validateManifest(await response.json())
}

const isCurrent = async dist => {
  try {
    validateManifest(JSON.parse(await readFile(dist, 'utf8')))
    return true
  } catch (_) {
    return false
  }
}

module.exports = async ({ dist = DIST } = {}) => {
  if (!(await isCurrent(dist))) await rm(dist, { force: true })
  return require('../create-provider').fromCode(fetchManifest, { dist })
}

module.exports.dist = DIST
module.exports.MANIFEST_URL = MANIFEST_URL
module.exports.fetchManifest = fetchManifest
module.exports.validateManifest = validateManifest
