import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, test } from 'vitest'

const FILE = path.join(process.cwd(), 'static/.well-known/mcp-registry-auth')
const PROOF_RECORD = /^v=MCPv1; k=ed25519; p=(.+)$/
const ED25519_PUBLIC_KEY_BYTES = 32

describe('mcp-registry-auth', () => {
  test('publishes only valid Ed25519 public keys', () => {
    const records = fs.readFileSync(FILE, 'utf8').trim().split('\n')

    for (const record of records) {
      expect(record).toMatch(PROOF_RECORD)
      const [, publicKey] = record.match(PROOF_RECORD)
      const decodedKey = Buffer.from(publicKey, 'base64')
      expect(decodedKey).toHaveLength(ED25519_PUBLIC_KEY_BYTES)
      expect(decodedKey.toString('base64')).toBe(publicKey)
    }
  })
})
