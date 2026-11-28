import { spawnSync } from 'node:child_process';
import { access, copyFile, mkdir, mkdtemp, readFile, rm } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);
const cliPackagePath = require.resolve('zapier-platform-cli/package.json');
const cliPackage = JSON.parse(await readFile(cliPackagePath, 'utf8'));
const cli = resolve(dirname(cliPackagePath), cliPackage.bin['zapier-platform']);
const npm = process.env.npm_execpath;
if (!npm) throw new Error('Run this command through npm run build or npm run build:local.');

const stage = await mkdtemp(join(tmpdir(), 'ultiwrite-zapier-runtime-'));
function run(args) {
  const result = spawnSync(process.execPath, args, { cwd: stage, stdio: 'inherit' });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error('Zapier package build command failed.');
}

try {
  for (const file of [
    '.gitignore', 'index.js', 'partner-client.cjs', 'package.json', 'package-lock.json', 'LICENSE',
    'INSTALL.md', 'build-runtime.mjs', 'native.test.cjs',
  ]) {
    await copyFile(join(root, file), join(stage, file));
  }
  // The CLI stays in the developer checkout. Only production dependencies are
  // installed in the directory that Zapier packs.
  run([npm, 'ci', '--omit=dev', '--ignore-scripts', '--no-audit', '--no-fund']);
  run([cli, 'build', '--skip-dep-install', '--skip-validation']);
  const archiveDirectory = join(stage, 'build');
  const archives = ['build.zip', 'source.zip'];
  await Promise.all(archives.map(name => access(join(archiveDirectory, name))));
  const output = join(root, 'build');
  await mkdir(output, { recursive: true });
  for (const name of archives) await copyFile(join(archiveDirectory, name), join(output, name));
  console.log('Built build/build.zip from a production-only dependency install.');
} finally {
  await rm(stage, { recursive: true, force: true });
}
