# AEGIS verification record — ultiwrite-plugins

Date: 2026-12-28  
Branch: `cursor/aegis-defensive-security-c66f`  
Environment: Node.js 22.24.0, npm 10.9.9, isolated local runs. No production credentials, customer documents, or paid investigations were used.

## Intended protection

Add regression coverage and an internal evidence record for connector-layer controls: MCP permission boundaries, AI instruction boundaries, synthetic multi-organization fixtures, secret scanning, OAuth discovery refusal, redaction, SBOM inventory, and privacy-preserving event schema.

Existing customer connector behavior, package versions, archives, OAuth flows, and hosted endpoints were left unchanged.

## Commands and results

| Command | Result |
| --- | --- |
| `node scripts/validate-public-plugins.mjs` | PASS (`public plugin tree ok`) |
| `node --test scripts/test/aegis-defensive.test.mjs` | PASS 18/18 |
| `npm run build` | PASS |
| `npm test` | PASS 106/106, including existing CLI, client, EmDash, release, and new AEGIS tests |
| `npm run test:package` | PASS |
| `npm run validate` | PASS (`pack-public-connectors.mjs --check`) |
| `vscode`: `npm test` (`tsc` + node tests) | PASS 24/24 |
| `emdash`: `npm run verify` | PASS (24 tests, validate, bundle) |
| `microsoft365`: `npm run check` and `npm run build` | PASS (schema validation + 10 tests) |
| `registry`: `npm run check` | PASS |
| `node scripts/verify-distribution.mjs` | PASS after aligning the stale Zapier pin assertion; WordPress PHP checks `NOT_RUN` because `php` is unavailable |
| `python3 scripts/pack-distribution.py` | PASS; submission not performed |
| generated Zapier `npm test` | PASS 4/4 |
| generated n8n `npm run lint` and `npm run build` | PASS |
| `npm audit` root / vscode / emdash / registry | 0 vulnerabilities |
| `npm audit` microsoft365 | 8 total (1 low, 1 moderate, 6 high); `--omit=dev` 0 |
| `npm audit` zapier | 8 total (2 low, 4 moderate, 2 high); `--omit=dev` 0 |
| GitHub Dependabot/CodeQL/secret-scanning alert APIs | 403 Resource not accessible by integration |
| GitHub Actions on `main` `47ba0c2` | Jobs did not start: account locked due to a billing issue |

## Functionality preservation

- Current connector archives were rebuilt/checked and historical archives were preserved.
- No plugin version bump was required because packaged plugin source was not changed.
- Existing tests were preserved. The Zapier generation assertion was updated from `19.3.0` to the already committed `19.4.0` pin so the existing test matches current source. No dependency was upgraded in this change.
- No authentication, authorization, billing, report, or hosted-service logic was modified.

## Rollback

Revert the AEGIS branch commits. No production deployment, credential, database, or infrastructure change needs rollback.

## Independent assessment still required

- Authenticated host acceptance (`hosts/enterprise/acceptance.md`)
- Live two-account isolation on the hosted MCP and Partner API
- Hosted retention, deletion, encryption, rate limits, and upload budgets
- Independent penetration test
- GitHub Actions restoration and CodeQL/Dependabot alert review by a repository owner
