import test from 'node:test'
import assert from 'node:assert/strict'
import { execFile, spawnSync } from 'node:child_process'
import { once } from 'node:events'
import { createServer } from 'node:http'
import { mkdtemp, realpath, readFile, writeFile, readdir, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const bin = fileURLToPath(new URL('../bin/ultiwrite.mjs', import.meta.url))
const packageVersion = JSON.parse(await readFile(new URL('../../package.json', import.meta.url), 'utf8')).version
const run = (args, cwd) => spawnSync(process.execPath, [bin, ...args], { cwd, encoding: 'utf8', timeout: 10000 })
async function fixture(t) {
  const folder = await realpath(await mkdtemp(join(tmpdir(), 'ultiwrite-command-')))
  t.after(() => rm(folder, { recursive: true, force: true }))
  return folder
}

test('help, version and client inventory run without touching settings', async t => {
  const folder = await fixture(t)
  assert.match(run([], folder).stdout, /Usage: ultiwrite/)
  assert.equal(run(['--version'], folder).stdout.trim(), packageVersion)
  const result = run(['clients', '--json'], folder)
  assert.equal(result.status, 0, result.stderr)
  const clients = JSON.parse(result.stdout)
  assert.ok(clients.some(client => client.id === 'cursor'))
  assert.ok(clients.some(client => client.id === 'claude-desktop' && client.hosted))
  assert.ok(clients.some(client => client.id === 'gemini' && client.project))
  assert.ok(clients.some(client => client.id === 'kiro' && client.project))
  assert.ok(clients.some(client => client.id === 'opencode' && client.requiresConfig))
  assert.deepEqual(await readdir(folder), [])
})

test('complete command journey preserves unrelated secrets without printing them', async t => {
  const folder = await fixture(t)
  const file = join(folder, 'profile with spaces.json')
  const original = '{\n  // keep this comment\n  "mcpServers": {"other": {"url": "https://example.test", "headers": {"Authorization": "synthetic-private-value"}}}\n}\n'
  await writeFile(file, original)
  let result = run(['install', 'cursor', '--config', file, '--json'], folder)
  assert.equal(result.status, 0, result.stderr)
  assert.equal(JSON.parse(result.stdout).installed, true)
  assert.equal(JSON.parse(result.stdout).changed, true)
  assert.doesNotMatch(result.stdout + result.stderr, /synthetic-private-value/)
  const installed = await readFile(file, 'utf8')
  assert.match(installed, /keep this comment/)
  assert.match(installed, /synthetic-private-value/)
  result = run(['status', 'cursor', '--config', file, '--json'], folder)
  assert.equal(result.status, 0, result.stderr)
  assert.equal(JSON.parse(result.stdout).installed, true)
  result = run(['install', 'cursor', '--config', file, '--json'], folder)
  assert.equal(JSON.parse(result.stdout).changed, false)
  assert.equal(await readFile(file, 'utf8'), installed)
  result = run(['uninstall', 'cursor', '--config', file, '--json'], folder)
  assert.equal(result.status, 0, result.stderr)
  assert.equal(JSON.parse(result.stdout).installed, false)
  assert.match(await readFile(file, 'utf8'), /synthetic-private-value/)
  assert.equal(run(['status', 'cursor', '--config', file], folder).status, 1)
})

test('project install and claude alias use the correct configuration shapes', async t => {
  const folder = await fixture(t)
  let result = run(['install', 'claude', '--scope', 'project', '--json'], folder)
  assert.equal(result.status, 0, result.stderr)
  assert.deepEqual(JSON.parse(await readFile(join(folder, '.mcp.json'), 'utf8')), {
    mcpServers: { ultiwrite: { type: 'http', url: 'https://mcp.dwsoffshorepartners.com/mcp' } },
  })
  result = run(['install', 'vscode', '--scope', 'project', '--json'], folder)
  assert.equal(result.status, 0, result.stderr)
  assert.equal(JSON.parse(await readFile(join(folder, '.vscode', 'mcp.json'), 'utf8')).servers.ultiwrite.type, 'http')
})

test('Gemini CLI alias installs and removes the project connection', async t => {
  const folder = await fixture(t)
  const configPath = join(folder, '.gemini', 'settings.json')
  const args = ['gemini-cli', '--scope', 'project', '--json']
  const installed = run(['install', ...args], folder)
  assert.equal(installed.status, 0, installed.stderr)
  assert.equal(JSON.parse(installed.stdout).path, configPath)
  assert.equal(JSON.parse(await readFile(configPath, 'utf8')).mcpServers.ultiwrite.httpUrl, 'https://mcp.dwsoffshorepartners.com/mcp')
  assert.equal(run(['status', ...args], folder).status, 0)
  assert.equal(run(['uninstall', ...args], folder).status, 0)
  assert.deepEqual(JSON.parse(await readFile(configPath, 'utf8')).mcpServers, {})
})

test('online doctor uses the environment HTTPS proxy for public discovery', {
  skip: !process.allowedNodeEnvironmentFlags.has('--use-env-proxy'),
}, async t => {
  const folder = await fixture(t)
  const destinations = []
  const proxy = createServer()
  proxy.on('connect', (request, socket) => {
    destinations.push(request.url)
    socket.end('HTTP/1.1 502 Temporary test response\r\nConnection: close\r\n\r\n')
  })
  proxy.listen(0, '127.0.0.1')
  await once(proxy, 'listening')
  t.after(() => new Promise(resolve => proxy.close(resolve)))

  const env = Object.fromEntries(Object.entries(process.env).filter(([key]) =>
    !['http_proxy', 'https_proxy', 'no_proxy', 'node_use_env_proxy', 'node_options'].includes(key.toLowerCase())))
  env.HTTPS_PROXY = `http://127.0.0.1:${proxy.address().port}`
  const result = await new Promise(resolve => {
    execFile(process.execPath, [bin, 'doctor', '--json'], { cwd: folder, env, encoding: 'utf8', timeout: 15000 },
      (error, stdout) => resolve({ status: error?.code, stdout }))
  })

  assert.deepEqual(destinations, ['mcp.dwsoffshorepartners.com:443', 'mcp.dwsoffshorepartners.com:443'])
  assert.equal(result.status, 1)
  assert.equal(JSON.parse(result.stdout).ok, false)
})

test('dry run creates neither directories nor files', async t => {
  const folder = await fixture(t)
  const result = run(['install', 'cursor', '--scope', 'project', '--dry-run', '--json'], folder)
  assert.equal(result.status, 0, result.stderr)
  const value = JSON.parse(result.stdout)
  assert.equal(value.dryRun, true)
  assert.equal(value.changed, true)
  assert.equal(value.installed, false)
  assert.deepEqual(await readdir(folder), [])
})

test('unsupported or ambiguous flags fail before any mutation', async t => {
  const folder = await fixture(t)
  for (const args of [
    ['install'], ['install', 'missing'], ['install', 'cursor', '--all'],
    ['install', 'cursor', '--scope', 'other'], ['install', 'cursor', '--config'],
    ['install', 'codex', '--scope', 'project'], ['install', 'cursor', '--offline'],
    ['status', 'cursor', '--force'], ['install', 'cursor', '--force', '--force'],
    ['doctor', '--scope', 'user'], ['clients', 'cursor'],
    ['install', 'chatgpt', '--config', 'anything.json'],
  ]) {
    const result = run(args, folder)
    assert.equal(result.status, 2, `${args.join(' ')}: ${result.stderr}`)
  }
  for (const client of ['cline', 'windsurf']) assert.equal(run(['install', client], folder).status, 1)
  assert.deepEqual(await readdir(folder), [])
})

test('hosted client commands provide honest setup instructions with no configuration claim', async t => {
  const folder = await fixture(t)
  for (const client of ['chatgpt', 'claude-desktop', 'grok']) {
    for (const command of ['install', 'status', 'uninstall']) {
      const result = run([command, client, '--json'], folder)
      assert.equal(result.status, 0, result.stderr)
      const value = JSON.parse(result.stdout)
      assert.equal(value.installed, null)
      assert.equal(value.changed, false)
      assert.equal(value.managedBy, 'host-account')
    }
  }
  assert.deepEqual(await readdir(folder), [])
})

test('offline doctor states that neither connectivity nor account authorization was checked', async t => {
  const folder = await fixture(t)
  const result = run(['doctor', '--offline', '--json'], folder)
  assert.equal(result.status, 0, result.stderr)
  const value = JSON.parse(result.stdout)
  assert.equal(value.endpoint, 'https://mcp.dwsoffshorepartners.com/mcp')
  assert.equal(value.checked, false)
  assert.equal(value.authenticated, false)
  assert.equal(Object.hasOwn(value, 'ok'), false)
  assert.deepEqual(await readdir(folder), [])
})
