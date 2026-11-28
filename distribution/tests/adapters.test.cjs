const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.join(__dirname,'..');
function zapier(fetch) {
  const mod={exports:{}};
  const modules={
    'zapier-platform-core':{version:'19.3.0'},
    './package.json':require('../adapters/zapier/package.json'),
    './partner-client.cjs':require('../lib/partner-client.cjs'),
  };
  vm.runInNewContext(fs.readFileSync(path.join(root,'adapters/zapier/index.cjs'),'utf8'),{module:mod,exports:mod.exports,fetch,require:name=>modules[name]});
  return mod.exports;
}
const zapierHost={errors:{Error,ExpiredAuthError:Error,ThrottledError:Error}};
const syntheticCredentials={apiKey:'mock-credential'};
const apiJson=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{'content-type':'application/json'}});
test('Zapier no automatic triggers or long-running continuation',()=>{const a=zapier();assert.deepEqual(Object.keys(a.triggers),[]);assert.equal(a.creates.continue_case,undefined);});
test('Zapier authenticated call carries fixed host and no redirect',async()=>{
  let req;
  const a=zapier(async(url,options)=>{req={url,...options};return apiJson({organizationId:'test'});});
  await a.authentication.test(zapierHost,{authData:syntheticCredentials});
  assert.equal(req.url,'https://dwsoffshorepartners.com/api/v1/me');
  assert.equal(req.redirect,'error');
  assert.equal(req.headers.Authorization,'Bearer mock-credential');
});
test('Zapier hostile case id rejected before request',async()=>{
  let calls=0;
  const a=zapier(async()=>{calls++;return apiJson({});});
  await assert.rejects(a.creates.get_case.operation.perform(zapierHost,{authData:syntheticCredentials,inputData:{caseId:'../me'}}),/identifier/i);
  assert.equal(calls,0);
});
test('Zapier 401 redacts provider body',async()=>{
  const a=zapier(async()=>apiJson({secret:'sensitive-xyz'},401));
  await assert.rejects(a.authentication.test(zapierHost,{authData:syntheticCredentials}),e=>/reconnect/i.test(e.message)&&!e.message.includes('sensitive-xyz'));
});
test('Zapier create link explicit body and fields',async()=>{
  let req;
  const a=zapier(async(url,options)=>{req={url,...options};return apiJson({singleUse:true},201);});
  const out=await a.creates.create_upload_link.operation.perform(zapierHost,{authData:syntheticCredentials,inputData:{documentForensics:false}});
  assert.equal(req.method,'POST');
  assert.deepEqual(JSON.parse(req.body),{documentForensics:false});
  assert.equal(out.singleUse,true);
});
test('Chrome no background collection or broad permissions',()=>{const m=JSON.parse(fs.readFileSync(path.join(root,'adapters/chrome/manifest.json')));assert.equal(m.manifest_version,3);assert.deepEqual(m.permissions,['activeTab','scripting']);assert.equal(m.host_permissions,undefined);assert.equal(m.background,undefined);});
test('Chrome capture source has no fetch or remote code',()=>{const s=fs.readFileSync(path.join(root,'adapters/chrome/popup.js'),'utf8');assert.ok(!/\bfetch\s*\(|XMLHttpRequest|eval\s*\(/.test(s));});
test('Workspace manifest no broad Drive file scope',()=>{const m=JSON.parse(fs.readFileSync(path.join(root,'adapters/google-workspace/appsscript.json')));assert.ok(!m.oauthScopes.includes('https://www.googleapis.com/auth/drive'));assert.ok(!m.oauthScopes.includes('https://www.googleapis.com/auth/drive.readonly'));});
test('Workspace user properties not global script secret',()=>{const s=fs.readFileSync(path.join(root,'adapters/google-workspace/Code.js'),'utf8');assert.ok(s.includes('getUserProperties'));assert.ok(!s.includes('getScriptProperties'));assert.ok(s.includes('followRedirects: false'));assert.ok(!/console\.log|Logger\.log/.test(s));});
test('WordPress permission and nonce guards present',()=>{const s=fs.readFileSync(path.join(root,'adapters/wordpress/ultiwrite.php'),'utf8');assert.ok(s.includes("current_user_can('manage_options')"));assert.ok(s.includes("check_admin_referer('ultiwrite_action')"));assert.ok(s.includes("'redirection' => 0"));assert.ok(!s.includes('register_rest_route'));});
