'use strict';

const assert = require('node:assert/strict');
const { after, afterEach, before, test } = require('node:test');
const nock = require('nock');
const { createAppTester } = require('zapier-platform-core');
const app = require('./index.js');

const run = createAppTester(app);
const base = 'https://dwsoffshorepartners.com';
const authData = { apiKey: 'synthetic-zapier-fixture-key' };
const origin = () => nock(base, { reqheaders: { authorization: `Bearer ${authData.apiKey}`, accept: 'application/json' } });
const action = (key, inputData = {}, credentials = authData) => run(app.creates[key].operation.perform, { authData: credentials, inputData });
const snapshot = 'a'.repeat(64);
const pageToken = `${'b'.repeat(32)}.${'c'.repeat(43)}`;

before(() => nock.disableNetConnect());
afterEach(() => {
  const pending = nock.pendingMocks();
  nock.cleanAll();
  assert.deepEqual(pending, [], 'the declared API requests were sent');
});
after(() => nock.enableNetConnect());

test('the native Zapier runner connects and reads the entire workflow one bounded request at a time', async () => {
  const saved = { state: 'complete', caseId: 'case_fixture', linkedReportId: 'report_fixture' };
  origin()
    .get('/api/v1/me').reply(200, { organizationId: 'account_fixture' })
    .get('/api/v1/cases').query({ limit: '1' }).reply(200, { cases: [], nextCursor: 'case_next' })
    .get('/api/v1/cases').query({ limit: '1', cursor: 'case_next' }).reply(200, { cases: [saved], nextCursor: null })
    .get('/api/v1/cases/case_fixture').reply(200, saved)
    .get('/api/v1/cases/case_fixture/brief').reply(200, { state: 'saved_report', evidenceRequired: [] })
    .get('/api/v1/reports/report_fixture/export').reply(200, { state: 'saved_report', reportId: 'report_fixture' })
    .get('/api/v1/usage').reply(200, { analysisCredits: { remaining: 4 } })
    .post('/api/v1/upload-links', { documentForensics: false }).reply(201, { singleUse: true });

  assert.equal((await run(app.authentication.test, { authData })).organizationId, 'account_fixture');
  const first = await action('list_cases', { limit: '1' });
  const second = await action('list_cases', { limit: '1', cursor: first.nextCursor });
  assert.deepEqual(second, { cases: [saved], nextCursor: null });
  assert.deepEqual(await action('get_case', { caseId: second.cases[0].caseId }), saved);
  assert.equal((await action('get_brief', { caseId: saved.caseId })).state, 'saved_report');
  assert.equal((await action('get_export', { reportId: saved.linkedReportId })).reportId, saved.linkedReportId);
  assert.equal((await action('get_usage')).analysisCredits.remaining, 4);
  assert.deepEqual(await action('create_upload_link', { documentForensics: 'false' }), { singleUse: true });
});

test('continuations replay all eight bound offsets and retain a collection whose next cursor is null', async () => {
  const pagePath = '/api/v1/cases/case_fixture/findings';
  const nextOffsets = {
    cursor: '5', sectionCursor: '2', evidenceCursor: '3', limitationCursor: '4', chronologyCursor: '5',
    actionCursor: '6', metricCursor: '7', extensionCursor: '8',
  };
  const first = { state: 'saved_report', pageToken, report: { snapshot, nextCursor: '5', nextSectionCursor: '2',
    nextEvidenceCursor: '3', nextLimitationCursor: '4', nextChronologyCursor: '5', nextActionCursor: '6',
    nextMetricCursor: '7', nextExtensionCursor: '8' } };
  const second = { state: 'saved_report', pageToken, report: { snapshot, nextEvidenceCursor: '4', pageBinding: {
    findingsOffset: 5, sectionOffset: 2, evidenceOffset: 3, limitationOffset: 4, chronologyOffset: 5,
    actionOffset: 6, metricOffset: 7, extensionOffset: 8,
  } } };
  origin()
    .get(pagePath).query({ limit: '5' }).reply(200, first)
    .get(pagePath).query({ limit: '5', snapshot, pageToken, ...nextOffsets }).reply(200, second)
    .get(pagePath).query({ limit: '5', snapshot, pageToken, ...nextOffsets, evidenceCursor: '4' })
    .reply(200, { state: 'saved_report', report: { snapshot } });

  const page = await action('get_findings_page', { caseId: 'case_fixture', limit: 5 });
  assert.ok(page.continuation);
  const subsequent = await action('get_findings_page', { caseId: 'case_fixture', continuation: page.continuation });
  const terminal = await action('get_findings_page', { caseId: 'case_fixture', continuation: subsequent.continuation });
  assert.equal(terminal.continuation, null);
  await assert.rejects(action('get_findings_page', { caseId: 'different_case', continuation: page.continuation }), /same case/);
  await assert.rejects(action('get_findings_page', { caseId: 'case_fixture', limit: 4, continuation: page.continuation }), /page size/);
});

test('authentication and account-approval failures omit the upstream body', async () => {
  origin()
    .get('/api/v1/me').reply(401, { secret: 'untrusted-provider-body' })
    .get('/api/v1/usage').reply(403, { secret: 'untrusted-provider-body' });
  await assert.rejects(run(app.authentication.test, { authData }), error =>
    /Reconnect|reconnect/.test(error.message) && !error.message.includes('untrusted-provider-body'));
  await assert.rejects(action('get_usage'), error =>
    /approval/.test(error.message) && !error.message.includes('untrusted-provider-body'));
});

test('the transport rejects a redirect before making any second request', async () => {
  origin().get('/api/v1/usage').reply(307, '', { location: `${base}/redirect-receiver` });
  let redirectFollowed = false;
  nock(base).get('/redirect-receiver').optionally().reply(() => {
    redirectFollowed = true;
    return [200, { unexpected: true }];
  });
  await assert.rejects(action('get_usage'), /usable response/);
  assert.equal(redirectFollowed, false);
});
