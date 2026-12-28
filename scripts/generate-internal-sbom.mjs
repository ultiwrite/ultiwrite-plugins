#!/usr/bin/env node
// Generate an internal CycloneDX-like SBOM from committed lockfiles.
// Does not contact a registry, publish, or modify dependencies.
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const lockfiles = [
  'package-lock.json',
  'registry/package-lock.json',
  'emdash/package-lock.json',
  'vscode/package-lock.json',
  'microsoft365/package-lock.json',
  'distribution/adapters/zapier/package-lock.json',
]

function componentsFromLock(rel) {
  const lock = JSON.parse(readFileSync(join(root, rel), 'utf8'))
  const packages = lock.packages ?? {}
  const components = []
  for (const [path, meta] of Object.entries(packages)) {
    if (!path) continue
    const name = meta.name ?? path.replace(/^node_modules\//, '')
    if (!name || !meta.version) continue
    components.push({
      type: 'library',
      name,
      version: meta.version,
      scope: meta.dev ? 'optional' : 'required',
      licenses: meta.license ? [{ license: { id: meta.license } }] : undefined,
      properties: [
        { name: 'ultiwrite:lockfile', value: rel },
        { name: 'ultiwrite:dev', value: String(Boolean(meta.dev)) },
        { name: 'ultiwrite:resolved', value: meta.resolved ?? '' },
      ],
    })
  }
  return components.sort((a, b) => `${a.name}@${a.version}`.localeCompare(`${b.name}@${b.version}`))
}

const lockfileDigests = Object.fromEntries(lockfiles.map(rel => [
  rel,
  createHash('sha256').update(readFileSync(join(root, rel))).digest('hex'),
]))

const sbom = {
  bomFormat: 'CycloneDX',
  specVersion: '1.5',
  serialNumber: 'urn:uuid:uw-aegis-ultiwrite-plugins-internal',
  version: 1,
  metadata: {
    timestamp: '2026-12-28T00:00:00.000Z',
    component: {
      type: 'application',
      name: 'ultiwrite-plugins',
      version: JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')).version,
    },
    properties: [
      { name: 'ultiwrite:classification', value: 'internal-engineering-inventory' },
      { name: 'ultiwrite:source', value: 'committed npm lockfiles only' },
      { name: 'ultiwrite:note', value: 'This inventory is not a signed attestation, vulnerability scan, or certification.' },
    ],
  },
  components: lockfiles.flatMap(componentsFromLock),
  lockfileDigests,
}

const out = join(root, 'docs/aegis/SBOM.json')
const invokedDirectly = process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url
if (invokedDirectly) {
  if (process.argv.includes('--write')) {
    writeFileSync(out, JSON.stringify(sbom, null, 2) + '\n')
    process.stdout.write(`wrote ${out} (${sbom.components.length} components)\n`)
  } else {
    process.stdout.write(JSON.stringify({ componentCount: sbom.components.length, lockfileDigests }, null, 2) + '\n')
  }
}

export { sbom, lockfiles, lockfileDigests }
