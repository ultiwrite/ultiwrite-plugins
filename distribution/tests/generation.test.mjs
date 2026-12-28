import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdir, mkdtemp, readFile, readdir, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { buildDistribution } from '../../scripts/build-distribution.mjs';
const output=await mkdtemp(join(tmpdir(),'ultiwrite-distribution-'));
await buildDistribution(output);
const json=async p=>JSON.parse(await readFile(join(output,p),'utf8'));
const text=p=>readFile(join(output,p),'utf8');
test('all 21 channel dossiers exist and do not claim publication',async()=>{const c=await json('READINESS.json');assert.equal(c.channels.length,21);for(const ch of c.channels){assert.equal(ch.publication,'NOT_PERFORMED');assert.equal(ch.hostAcceptance,'NOT_RUN');assert.ok((await text(ch.id+'/SUBMISSION.md')).includes('NOT_RUN'));}});
test('registry remote preserves canonical namespace and 100 character description limit',async()=>{const s=await json('mcp-registry/server.json');assert.equal(s.name,'com.dwsoffshorepartners/ultiwrite');assert.ok(s.description.length<=100);assert.equal(s.remotes[0].type,'streamable-http');assert.equal(s.packages,undefined);});
test('Gemini uses httpUrl not SSE url and never bypasses consent',async()=>{const g=await json('gemini-cli/gemini-extension.json');assert.equal(g.mcpServers.ultiwrite.httpUrl,'https://dwsoffshorepartners.com/api/integrations/ultiwrite/mcp');assert.equal(g.mcpServers.ultiwrite.url,undefined);assert.equal(g.mcpServers.ultiwrite.trust,undefined);});
test('Antigravity manifest points to included native config and skill',async()=>{assert.equal((await json('antigravity/plugin.json')).name,'ultiwrite');assert.ok((await text('antigravity/skills/ultiwrite/SKILL.md')).startsWith('---\nname: ultiwrite\n'));assert.ok((await json('antigravity/mcp_config.json')).mcpServers.ultiwrite.serverUrl);});
test('Docker dynamic remote does not contain invented tools',async()=>{assert.deepEqual(await json('docker/servers/ultiwrite/tools.json'),[]);const s=await text('docker/servers/ultiwrite/server.yaml');assert.match(s,/type: remote/);assert.match(s,/tools: true/);assert.ok(!s.includes('image:'));});
test('native n8n package has no runtime dependencies',async()=>{const p=await json('n8n/package.json');assert.equal(p.name,'n8n-nodes-ultiwrite');assert.equal(p.version,'0.1.2');assert.equal(p.dependencies,undefined);assert.equal(p.license,'MIT');assert.equal(p.n8n.nodes.length,1);assert.equal(p.n8n.strict,true);
  assert.ok(p.files.includes('INSTALL.md'));
  assert.match(await text('n8n/INSTALL.md'), /List Releases Page/);
  assert.match(await text('n8n/eslint.config.mjs'), /@n8n\/node-cli\/eslint/);
  for (const asset of ['n8n/nodes/Ultiwrite/ultiwrite.svg','n8n/credentials/ultiwrite.svg']) {
    const encoded = (await text(asset)).match(/data:image\/png;base64,([A-Za-z0-9+/=]+)/)?.[1];
    assert.ok(encoded);
    assert.deepEqual(Buffer.from(encoded,'base64'), await readFile(join(output,'assets/logo.png')));
  }
});
test('Zapier action bundle includes the pinned native toolchain, shared contract and mock suite',async()=>{
  const p=await json('zapier/package.json');
  assert.equal(p.main,'index.js');
  assert.equal(p.version,'0.1.3');
  assert.match(await text('zapier/index.js'), /module\.exports/);
  assert.equal(p.dependencies['zapier-platform-core'],'19.4.0');
  assert.equal(p.devDependencies['zapier-platform-cli'],p.dependencies['zapier-platform-core']);
  const lock=await json('zapier/package-lock.json');
  assert.equal(lock.version,p.version);
  assert.deepEqual(lock.packages[''].devDependencies,p.devDependencies);
  assert.ok((await text('zapier/partner-client.cjs')).includes('createClient'));
  assert.ok((await text('zapier/native.test.cjs')).includes('createAppTester'));
  assert.ok((await text('zapier/build-runtime.mjs')).includes("'--omit=dev'"));
});
test('Make modules exclude long continuations and sanitize sensitive headers/links',async()=>{const b=await json('make/base.json');assert.ok(b.log.sanitize.includes('request.headers.authorization'));const dirs=await readdir(join(output,'make/modules'));assert.ok(dirs.length>=5);assert.ok(!dirs.some(x=>x.includes('continue')));assert.ok((await json('make/modules/createUploadLink/communication.json')).log.sanitize.includes('response.body.url'));});
test('Microsoft not represented as ready without real tenant values',async()=>{const t=await json('microsoft/manifest.template.json');assert.ok(JSON.stringify(t).includes('REQUIRED_'));assert.ok((await text('microsoft/SUBMISSION.md')).includes('NOT_RUN'));});
test('HubSpot identifies the merged OAuth backend and remaining deal card work',async()=>{const s=await text('hubspot/IMPLEMENTATION_HANDOFF.md');assert.ok(s.includes('pull/687'));assert.ok(s.includes('merged on November 2, 2026'));assert.ok(s.includes('deal card'));});
test('existing listings receive copy dossiers only, no duplicate source overwrite',async()=>{for(const id of ['chatgpt','cursor','claude','emdash']){const l=await json(id+'/LISTING.json');assert.equal(l.action,'update-existing-record');assert.ok(!((await readdir(join(output,id))).includes('plugin.json')));}});
test('deterministic inventory has actual hashes and size',async()=>{const i=await json('INVENTORY.json');assert.ok(i.files.length>70);for(const f of i.files){assert.match(f.sha256,/^[a-f0-9]{64}$/);assert.ok(f.bytes>0);}assert.equal(i.files.some(f=>f.path.includes('node_modules')),false);});
test('regeneration preserves local staging files and excludes them from the generated inventory',async()=>{
  const staged=await mkdtemp(join(tmpdir(),'ultiwrite-distribution-rebuild-'));
  await mkdir(join(staged,'zapier/node_modules'),{recursive:true});
  const local=['zapier/node_modules/test-fixture','zapier/.zapierapprc'];
  for (const path of local) await writeFile(join(staged,path),'synthetic local fixture');
  await buildDistribution(staged);
  const inventory=JSON.parse(await readFile(join(staged,'INVENTORY.json'),'utf8'));
  assert.ok(inventory.files.some(file=>file.path==='zapier/package-lock.json'));
  for (const path of local) {
    assert.equal(inventory.files.some(file=>file.path===path),false);
    assert.equal(await readFile(join(staged,path),'utf8'),'synthetic local fixture');
  }
});
test('Make disables GET and POST redirects on each credential-bearing call',async()=>{for(const d of await readdir(join(output,'make/modules'))){const m=await json(`make/modules/${d}/communication.json`);assert.equal(m.followRedirect,false);assert.equal(m.followAllRedirect,false);}const c=await json('make/connection/communication.json');assert.equal(c.followRedirect,false);});
test('Glama remote claim distinguished from repository maintainers',async()=>{const c=await json('glama/well-known-glama.json');assert.deepEqual(c.maintainers,[{email:'nick@ultiwrite.co'}]);});
