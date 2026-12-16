'use strict'

const path = require('path')

const MANIFEST_URL =
  'https://raw.githubusercontent.com/microlinkhq/microlink/master/packages/integrations/integrations.json'
const MANIFEST_VERSION = 1
const DIST = path.resolve(__dirname, '../../../data/integrations.json')

const isText = value => typeof value === 'string' && value.length > 0

const fail = reason => {
  throw new Error(`integrations.json from ${MANIFEST_URL}: ${reason}`)
}

const validateClient = (client, index) => {
  ;['id', 'label', 'path', 'copy'].forEach(field => {
    if (!isText(client?.[field])) fail(`clients[${index}].${field} is missing`)
  })
  if (client.path !== `/integrations/${client.id}`) {
    fail(`clients[${index}].path is ${client.path}`)
  }
}

const validateManifest = manifest => {
  if (manifest?.version !== MANIFEST_VERSION) {
    fail(`version ${manifest?.version}, this site reads ${MANIFEST_VERSION}`)
  }
  if (!isText(manifest.mcpServerUrl)) fail('mcpServerUrl is missing')
  if (!isText(manifest.hub?.copy)) fail('hub.copy is missing')
  if (!Array.isArray(manifest.clients) || manifest.clients.length === 0) {
    fail('clients is empty')
  }
  manifest.clients.forEach(validateClient)
  const { listing } = manifest
  if (
    !isText(listing?.oneLiner) ||
    !isText(listing.intro) ||
    !isText(listing.beforeConnecting) ||
    !Array.isArray(listing.capabilities) ||
    !Array.isArray(listing.dataAccess)
  ) {
    fail('listing is incomplete')
  }
  return manifest
}

const fetchManifest = async () => {
  const response = await fetch(MANIFEST_URL)
  if (!response.ok) fail(`HTTP ${response.status}`)
  return validateManifest(await response.json())
}

module.exports = () =>
  require('../create-provider').fromCode(fetchManifest, { dist: DIST })

module.exports.dist = DIST
module.exports.MANIFEST_URL = MANIFEST_URL
module.exports.validateManifest = validateManifest
