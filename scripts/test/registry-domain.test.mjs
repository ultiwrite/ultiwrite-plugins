import test from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { createPrivateKey, createPublicKey, sign, verify } from 'node:crypto'
import { mkdtemp, readFile, rm, stat } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const script = fileURLToPath(new URL('../../registry/prepare-domain.mjs', import.meta.url))

test('domain preparation creates one key pair for PEM, publisher login and the public proofs', async () => {
  const temporary = await mkdtemp(join(tmpdir(), 'ultiwrite-mcp-publisher-'))
  try {
    const target = join(temporary, 'private', 'registry')
    const result = spawnSync(process.execPath, [script, target], { encoding: 'utf8' })
    assert.equal(result.status, 0, result.stderr)
    const read = name => readFile(join(target, name), 'utf8')
    const [pem, hex, dns, http] = await Promise.all([
      read('publisher-key.pem'), read('publisher-key.hex'), read('dns-record.txt'), read('mcp-registry-auth'),
    ])
    const seed = hex.trim()
    assert.ok(/^[0-9a-f]{64}$/.test(seed), 'Publisher key file must contain a 32-byte hex seed')
    assert.ok(!result.stdout.includes(seed), 'Publisher seed must stay out of process output')
    // PKCS#8 fields for an Ed25519 private key followed by its 32-byte seed.
    const prefix = Buffer.from('302e020100300506032b657004220420', 'hex')
    const publisherKey = createPrivateKey({ key: Buffer.concat([prefix, Buffer.from(seed, 'hex')]), format: 'der', type: 'pkcs8' })
    const publicKey = createPublicKey(pem)
    const publicBytes = Buffer.from(publicKey.export({ format: 'jwk' }).x, 'base64url')
    const proof = `v=MCPv1; k=ed25519; p=${publicBytes.toString('base64')}`
    assert.equal(dns, `Host: @\nType: TXT\nValue: ${proof}\n`)
    assert.equal(http, `${proof}\n`)
    const challenge = Buffer.from('Ultiwrite Registry fixture')
    assert.ok(verify(null, challenge, publicKey, sign(null, challenge, publisherKey)))

    if (process.platform !== 'win32') {
      assert.equal((await stat(target)).mode & 0o777, 0o700)
      for (const name of ['publisher-key.pem', 'publisher-key.hex']) {
        assert.equal((await stat(join(target, name))).mode & 0o777, 0o600)
      }
    }
    const repeated = spawnSync(process.execPath, [script, target], { encoding: 'utf8' })
    assert.equal(repeated.status, 2)
    assert.ok((await read('publisher-key.hex')) === hex, 'A repeated run must preserve the original seed')
  } finally {
    await rm(temporary, { recursive: true, force: true })
  }
})
