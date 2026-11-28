#!/usr/bin/env node
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';

const buildDir = resolve(process.argv[2] ?? 'dist/distribution/n8n');
const [receipt] = JSON.parse(await readFile(join(buildDir, 'pack-receipt.json'), 'utf8'));
const archive = join(buildDir, receipt.filename);
assert.match(receipt.filename, /^n8n-nodes-ultiwrite-\d+\.\d+\.\d+\.tgz$/);
const integrity = createHash('sha512').update(await readFile(archive)).digest('base64');
assert.equal(receipt.integrity, 'sha512-' + integrity, 'Tarball integrity does not match npm pack');

// Keep the sandbox below the generated package so this test uses its installed n8n-workflow.
const sandbox = await mkdtemp(join(buildDir, '.verify-n8n-'));
try {
 execFileSync('tar', ['-xzf', archive, '-C', sandbox]);
 const packageDir = join(sandbox, 'package');
 const manifestPath = join(packageDir, 'package.json');
 const manifest = JSON.parse(await readFile(manifestPath, 'utf8'));
 assert.equal(manifest.name, 'n8n-nodes-ultiwrite');
 assert.equal(manifest.version, receipt.version);
 assert.equal(manifest.n8n.nodes.length, 1);
 assert.equal(manifest.n8n.credentials.length, 1);
 assert.match(await readFile(join(packageDir, 'INSTALL.md'), 'utf8'), /List Releases Page/);

 const load = createRequire(manifestPath);
 const nodeFile = join(packageDir, manifest.n8n.nodes[0]);
 const credentialFile = join(packageDir, manifest.n8n.credentials[0]);
 const node = new (load(nodeFile).Ultiwrite)();
 const credential = new (load(credentialFile).UltiwriteApi)();
 assert.equal(node.description.name, 'ultiwrite');
 assert.equal(node.description.credentials[0].name, credential.name);
 assert.equal(credential.test.request.url, '/me');

 for (const [icon, ownerFile] of [[node.description.icon, nodeFile], [credential.icon, credentialFile]]) {
  for (const iconPath of new Set([icon.light, icon.dark])) {
   assert.match(iconPath, /^file:[^/]+\.svg$/);
   assert.match(await readFile(join(dirname(ownerFile), iconPath.slice(5)), 'utf8'), /<svg /);
  }
 }
} finally {
 await rm(sandbox, { recursive: true, force: true });
}

console.log(`${receipt.filename} installs the Ultiwrite node and credential with both icons.`);
