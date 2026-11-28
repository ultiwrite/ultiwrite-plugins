import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { buildDistribution } from '../../scripts/build-distribution.mjs';
import { route } from '../lib/partner-client.cjs';

test('Make case status and findings components replay the fixed Partner API request contract',async t=>{
  const out=await mkdtemp(join(tmpdir(),'ultiwrite-make-scenario-'));
  t.after(()=>rm(out,{recursive:true,force:true}));
  await buildDistribution(out);
  const json=async file=>JSON.parse(await readFile(join(out,'make',file),'utf8'));
  const caseId='case_fixture';
  const snapshot='a'.repeat(64);
  const pageToken='fixture_token.'+'b'.repeat(43);
  const readPage=await json('modules/getFindingsPage/communication.json');
  const nextPage=await json('modules/getNextFindingsPage/communication.json');
  const initial={
    state:'saved_report',pageToken,report:{
      snapshot,nextCursor:'5',nextEvidenceCursor:'3',pageBinding:{sectionOffset:2},
      findings:[{id:'first_finding',title:'Synthetic first finding'}],
    },
  };
  const next={
    caseId,limit:'5',snapshot:initial.report.snapshot,pageToken:initial.pageToken,
    cursor:initial.report.nextCursor,sectionCursor:String(initial.report.pageBinding.sectionOffset),
    evidenceCursor:initial.report.nextEvidenceCursor,limitationCursor:'0',chronologyCursor:'0',
    actionCursor:'0',metricCursor:'0',extensionCursor:'0',
  };
  const visited=[];
  const fixture=(url)=>{
    visited.push(url.pathname);
    if(url.pathname==='/api/v1/cases/case_fixture') return {caseId,workflowStatus:'complete',linkedReportId:'report_fixture'};
    if(!url.searchParams.has('pageToken')) return initial;
    assert.deepEqual(Object.fromEntries(url.searchParams),Object.fromEntries(Object.entries(next).filter(([key])=>key!=='caseId')));
    return {state:'saved_report',report:{snapshot,findings:[{id:'second_finding',title:'Synthetic second finding'}]}};
  };
  async function call(name,component,input) {
    assert.equal(component.method,'GET');
    assert.equal(component.followRedirect,false);
    assert.equal(component.followAllRedirect,false);
    for(const parameter of await json(`modules/${name}/parameters.json`)) {
      assert.ok(new RegExp(parameter.validate.pattern).test(input[parameter.name]),parameter.name);
    }
    const url=new URL('https://dwsoffshorepartners.com/api/v1'+component.url.replace('{{encodeURL(parameters.caseId)}}',encodeURIComponent(input.caseId)));
    for(const [key,value] of Object.entries(component.qs??{})) {
      assert.equal(value,`{{parameters.${key}}}`);
      url.searchParams.set(key,input[key]);
    }
    assert.equal(component.response.output,'{{body}}');
    return fixture(url);
  }
  const status=await call('getCase',await json('modules/getCase/communication.json'),{caseId});
  assert.equal(status.workflowStatus,'complete');
  assert.ok(status.linkedReportId);
  assert.deepEqual(await call('getFindingsPage',readPage,{caseId:status.caseId,limit:'5'}),initial);
  assert.equal((await call('getNextFindingsPage',nextPage,next)).report.findings[0].id,'second_finding');
  assert.equal(route('getFindings',{...next,limit:5}).path.split('?')[0],'/cases/case_fixture/findings');
  assert.deepEqual(visited,Array(3).fill('/api/v1/cases/case_fixture').map((path,index)=>index===0?path:path+'/findings'));
  assert.ok(nextPage.log.sanitize.includes('request.qs.pageToken'));
  assert.ok(nextPage.log.sanitize.includes('response.body'));
  await assert.rejects(call('getNextFindingsPage',nextPage,{...next,sectionCursor:''}),/sectionCursor/);
});
