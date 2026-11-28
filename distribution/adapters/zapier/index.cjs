'use strict';

const { FINDINGS_COLLECTIONS, createClient, route } = require('./partner-client.cjs');
const { version } = require('./package.json');

// Use the shared, bounded, redirect-refusing transport without logging HTTP
// headers, signed URLs, page tokens, or response bodies through z.request.
async function request(z, bundle, operation, params = {}) {
  let client;
  try {
    client = createClient(bundle.authData?.apiKey, globalThis.fetch);
  } catch {
    throw new z.errors.ExpiredAuthError('Reconnect your Ultiwrite account.');
  }

  try {
    route(operation, params);
  } catch (error) {
    throw new z.errors.Error(error.message, 'INVALID_INPUT', 400);
  }
  try {
    return await client.call(operation, params);
  } catch (error) {
    if (error.status === 401) throw new z.errors.ExpiredAuthError('Replace or reconnect the Ultiwrite API credential.');
    if (error.status === 429) {
      throw new z.errors.ThrottledError('Ultiwrite request allowance or rate limit reached.', error.retryAfter || 60);
    }
    if (error.status) throw new z.errors.Error(error.message, 'ULTIWRITE', error.status);
    throw new z.errors.Error('Ultiwrite did not return a usable response. Check the saved case before retrying.', 'RESPONSE', 502);
  }
}

const idField = (key, label) => ({
  key, label, type: 'string', required: true, helpText: 'Use the exact identifier returned by this Ultiwrite account.',
});
const pageSizeField = (maximum) => ({
  key: 'limit', label: 'Page Size', type: 'integer', required: false,
  helpText: `Whole number from 1 through ${maximum}. Leave blank to use the Ultiwrite default.`,
});
const continuationField = {
  key: 'continuation', label: 'Previous Page Continuation', type: 'string', required: false,
  helpText: 'Leave blank for the first page. For later pages map Continuation from the previous step. Use the same case and API connection.',
};
const optional = value => value === '' || value === null || value === undefined ? undefined : value;
const parsedLimit = value => typeof value === 'string' && /^\d{1,2}$/.test(value) ? Number(value) : optional(value);
const pageFields = ['caseId', 'limit', 'snapshot', 'pageToken', ...FINDINGS_COLLECTIONS.map(([key]) => key)];

function listParams({ cursor, limit }) {
  return { cursor: optional(cursor), limit: parsedLimit(limit) };
}

function reportPageParams({ caseId, limit, continuation }) {
  const requestedLimit = parsedLimit(limit);
  if (optional(continuation) === undefined) {
    return { caseId, limit: requestedLimit };
  }
  let page;
  try {
    if (typeof continuation !== 'string' || continuation.length > 4096) throw Error();
    page = JSON.parse(continuation);
    if (!page || Array.isArray(page) || typeof page !== 'object'
      || !pageFields.every(key => Object.hasOwn(page, key)) || Object.keys(page).length !== pageFields.length
      || page.caseId !== caseId || (requestedLimit !== undefined && requestedLimit !== page.limit)
      || typeof page.snapshot !== 'string' || typeof page.pageToken !== 'string') throw Error();
    route('getFindings', page);
  } catch {
    throw new TypeError('Use the continuation returned by the same case and API connection, with the same page size.');
  }
  return page;
}

function nextReportPage(result, previous, z) {
  if (result.state !== 'saved_report' || !result.report ||
    !FINDINGS_COLLECTIONS.some(([, next]) => result.report[next] != null)) return { ...result, continuation: null };

  const { report, pageToken } = result;
  const nextPage = { caseId: previous.caseId, limit: previous.limit ?? 12, snapshot: report.snapshot, pageToken };
  for (const [key, next, binding] of FINDINGS_COLLECTIONS) {
    nextPage[key] = report[next] ?? report.pageBinding?.[binding] ?? 0;
  }
  try {
    if (typeof nextPage.snapshot !== 'string' || typeof nextPage.pageToken !== 'string') throw Error();
    route('getFindings', nextPage);
  } catch {
    throw new z.errors.Error('Ultiwrite returned an unusable report continuation. Reopen the saved report.', 'RESPONSE', 502);
  }
  return { ...result, continuation: JSON.stringify(nextPage) };
}

function action(key, label, description, op, inputFields, params, options = {}) {
  const sample = options.sample ?? { state: 'not_ready', meaning: 'Illustrative sample only.' };
  return {
    key, noun: 'Investigation', display: { label, description },
    operation: {
      inputFields, sample, ...(options.outputFields ? { outputFields: options.outputFields } : {}),
      async perform(z, bundle) {
        let input;
        try {
          input = params(bundle.inputData || {});
        } catch (error) {
          throw new z.errors.Error(error.message, 'INVALID_INPUT', 400);
        }
        const result = await request(z, bundle, op, input);
        return options.project ? options.project(result, input, z) : result;
      },
    },
  };
}

module.exports = {
  version, platformVersion: require('zapier-platform-core').version,
  authentication: {
    type: 'custom',
    fields: [{ key: 'apiKey', label: 'Ultiwrite API key', type: 'password', required: true,
      helpText: 'Create a dashboard key from an API-approved Ultiwrite account. Keep the key in this connection.' }],
    test: (z, bundle) => request(z, bundle, 'account'),
    connectionLabel: 'Ultiwrite API account',
  },
  triggers: {},
  searches: {},
  creates: {
    create_upload_link: action('create_upload_link', 'Create Secure Evidence Upload Link',
      'Create a short-lived, single-use link for an authorized person to submit evidence. Share the link privately.',
      'createUploadLink', [{ key: 'documentForensics', label: 'Request Document Forensics', type: 'boolean', required: true, default: 'false',
        helpText: 'Account entitlements and analysis credits apply.' }],
      ({ documentForensics }) => ({ documentForensics: documentForensics === 'true' || documentForensics === 'false'
        ? documentForensics === 'true' : documentForensics })),
    list_cases: action('list_cases', 'List Investigations',
      'Read one page of investigations for the connected account. Map its next cursor into a later step to read another page.',
      'listCases', [{ key: 'cursor', label: 'Previous Page Cursor', type: 'string', required: false,
        helpText: 'Leave blank to start. For later pages map Next Cursor from the previous step.' }, pageSizeField(20)], listParams,
      { sample: { cases: [], nextCursor: null, meaning: 'Illustrative sample only.' },
        outputFields: [{ key: 'nextCursor', label: 'Next Cursor', type: 'string' }] }),
    get_case: action('get_case', 'Get Investigation Status',
      'Read the saved case status and next step.', 'getCase', [idField('caseId', 'Case ID')], input => ({ caseId: input.caseId })),
    get_brief: action('get_brief', 'Get Saved Decision Brief',
      'Read the released Decision Brief and its limitations for a known case.',
      'getBrief', [idField('caseId', 'Case ID')], input => ({ caseId: input.caseId })),
    get_findings_page: action('get_findings_page', 'Get Saved Findings Page',
      'Read one page of the released report, including findings and available supporting evidence.',
      'getFindings', [idField('caseId', 'Case ID'), pageSizeField(12), continuationField], reportPageParams,
      { sample: { state: 'not_ready', continuation: null, meaning: 'Illustrative sample only.' },
        outputFields: [{ key: 'continuation', label: 'Continuation', type: 'string' }], project: nextReportPage }),
    get_export: action('get_export', 'Get Report Delivery Options',
      'Retrieve available report links. Website downloads require sign-in to the same account.',
      'getExport', [idField('reportId', 'Report ID')], input => ({ reportId: input.reportId })),
    get_usage: action('get_usage', 'Get Account Usage',
      'Read account analysis credits and API request usage. This request counts toward API usage.',
      'usage', [], () => ({})),
  },
};
