# Defensive control inventory — ultiwrite-plugins

Assessment date: 2026-12-28  
Repository revision assessed: `main` at `47ba0c2` plus this AEGIS branch  
Method: source review, existing tests, new isolated regression tests, lockfile inventory, and read-only GitHub metadata. Live hosted MCP, production databases, and customer accounts were not exercised.

Classification key: `VERIFIED`, `PARTIALLY VERIFIED`, `CONFIGURED BUT UNVERIFIED`, `DOCUMENTATION ONLY`, `ABSENT`, `REQUIRES OWNER REVIEW`, `NOT APPLICABLE`.

A `VERIFIED` label means the cited repository control was observed in source and, where noted, in automated tests. It does not mean the hosted service was independently assessed.

## 1. Authentication

| Control | Classification | Evidence |
| --- | --- | --- |
| Native MCP configs omit static bearer headers and use the canonical HTTPS endpoint | VERIFIED | `cursor/mcp.json`, `chatgpt/mcp.json`, `claude/.mcp.json`, `grokbot/mcp.json`, `copilot/mcp.json`; `scripts/validate-public-plugins.mjs`; `scripts/test/aegis-defensive.test.mjs` |
| Local adapter OAuth discovery requires matching resource, issuer, PKCE S256, and same-origin token endpoints | VERIFIED | `client/lib/oauth.mjs`; `client/test/interoperability.test.mjs`; `scripts/test/aegis-defensive.test.mjs` |
| VS Code OAuth uses PKCE S256, loopback callback, state check, issuer check, and SecretStorage | VERIFIED | `vscode/src/auth.ts`; `vscode/test/auth.test.cjs` |
| Local adapter stores credentials mode 0600 and does not print tokens | VERIFIED | `client/bin/ultiwrite-mcp.js`; `client/test/cli.test.mjs`; `client/test/transport.test.mjs` |
| Hosted authorization-server enforcement of PKCE, redirect URIs, and consent | REQUIRES OWNER REVIEW | Documented in `hosts/enterprise/security.md`; not live-tested here |
| Local adapter callback `state` uses timing-safe comparison | ABSENT | `client/bin/ultiwrite-mcp.js` uses `!==`; VS Code uses `timingSafeEqual`. See YELLOW proposals |

## 2. Authorization

| Control | Classification | Evidence |
| --- | --- | --- |
| Public catalog scopes limited to `ultiwrite:read` and `ultiwrite:evidence` | VERIFIED | `hosts/catalog.json`; `hosts/submissions/profiles.json`; `scripts/test/aegis-defensive.test.mjs` |
| Write tools are explicit: disposition, evidence submit, diligence run create | VERIFIED | `hosts/catalog.json` annotations `readOnlyHint: false` on those three tools |
| VS Code connector exposes a fixed tool allowlist | VERIFIED | `vscode/src/service.ts` `TOOL_NAMES`; `vscode/test/service.test.cjs` |
| EmDash admin route requires POST and `plugins:manage` | VERIFIED | `emdash/src/plugin.ts`; `emdash/tests/plugin.test.mjs` |
| Hosted enforcement that a grant cannot read another account | REQUIRES OWNER REVIEW | Skills instruct account checks; service enforcement is not in this repository |
| Partner API approval and staff privileges | REQUIRES OWNER REVIEW | `hosts/enterprise/security.md`; `api-keys.mdx` |

## 3. Tenant isolation

| Control | Classification | Evidence |
| --- | --- | --- |
| Skills refuse caller-supplied user or organization ids for account selection | PARTIALLY VERIFIED | `cursor/skills/ultiwrite/SKILL.md`, `claude/skills/ultiwrite/SKILL.md`; host execution `NOT_RUN` |
| VS Code rejects in-flight results after account reset | VERIFIED | `vscode/test/service.test.cjs` (`old account response is rejected after reset`) |
| VS Code discards delayed SecretStorage reads after disconnect | VERIFIED | `vscode/test/auth.test.cjs` |
| Local adapter credential profiles isolate files by profile name | VERIFIED | `client/lib/pure.mjs`; `client/test/interoperability.test.mjs`; `scripts/test/aegis-defensive.test.mjs` |
| Synthetic multi-organization fixtures for connector tests | VERIFIED | `evals/reviewer-fixtures/aegis-synthetic-orgs.json` |
| Hosted case/report/file isolation across organizations | REQUIRES OWNER REVIEW | `hosts/enterprise/acceptance.md` lists the live check as distinct from package validation |
| EmDash administrators share one configured organization key | DOCUMENTATION ONLY | `emdash/SECURITY.md` |

## 4. Session management

| Control | Classification | Evidence |
| --- | --- | --- |
| VS Code refresh serialization, refresh-token rotation, and disconnect during refresh | VERIFIED | `vscode/src/auth.ts`; `vscode/test/auth.test.cjs` |
| Local adapter refresh on 401 and logout removes the local profile | VERIFIED | `client/bin/ultiwrite-mcp.js`; `client/test/transport.test.mjs`; `client/test/cli.test.mjs` |
| Disconnect does not by itself prove upstream grant deletion | DOCUMENTATION ONLY | `hosts/enterprise/security.md`; `microsoft365/docs/privacy-and-data-flow.md` |
| Hosted session TTL, refresh reuse detection, and concurrent session policy | REQUIRES OWNER REVIEW | Not implemented in this repository |

## 5. Customer document confidentiality

| Control | Classification | Evidence |
| --- | --- | --- |
| Repository contains no customer documents or engine source | VERIFIED | `NOTICE`; `scripts/validate-public-plugins.mjs` forbidden trees; public source walk |
| Skills treat uploaded text, titles, and filenames as data | PARTIALLY VERIFIED | Present in overview/submit/read skills and Microsoft instructions; host model compliance `NOT_RUN` |
| Microsoft 365 package does not auto-transfer Copilot attachments | DOCUMENTATION ONLY | `microsoft365/appPackage/instructions.md`; `microsoft365/docs/privacy-and-data-flow.md` |
| Signed upload URLs treated as sensitive bearer capabilities | PARTIALLY VERIFIED | `emdash/src/plugin.ts` `validUpload`; `vscode/src/service.ts` `safeUploadLink`; live URL secrecy is operational |
| Bank statements, EINs, SSNs, tax documents, beneficial ownership | NOT APPLICABLE | This repository does not store or parse those records |
| Reviewer fixtures use fictional data only | VERIFIED | `evals/reviewer-fixtures/README.md`; `evals/reviewer-fixtures/aegis-untrusted-evidence.txt` |

## 6. Storage access

| Control | Classification | Evidence |
| --- | --- | --- |
| VS Code never forwards OAuth headers to object storage | VERIFIED | `vscode/src/service.ts`; `vscode/test/service.test.cjs` |
| Upload handoff origin/path/token checks | VERIFIED | `vscode/src/service.ts`; `emdash/src/plugin.ts`; `client/bin/ultiwrite-mcp.js` |
| Hosted bucket IAM, signed URL TTL, and single-use enforcement | REQUIRES OWNER REVIEW | Connector checks shape and expiry locally for EmDash; service policy is hosted |

## 7. Encryption

| Control | Classification | Evidence |
| --- | --- | --- |
| Public endpoints in connector configs use HTTPS | VERIFIED | MCP URL constants in manifests and `cli/lib/config.mjs` |
| VS Code credentials stored via SecretStorage | CONFIGURED BUT UNVERIFIED | `vscode/src/auth.ts`; depends on the VS Code host keychain |
| EmDash API key stored via host secret settings; host encryption required | DOCUMENTATION ONLY | `emdash/SECURITY.md`; `emdash/src/plugin.ts` |
| Local adapter credential files mode 0600 | VERIFIED | `client/bin/ultiwrite-mcp.js`; `client/test/cli.test.mjs` |
| Hosted data-at-rest and TLS termination | REQUIRES OWNER REVIEW | Outside this repository |

## 8. Data retention

| Control | Classification | Evidence |
| --- | --- | --- |
| Connector docs refuse to invent flagship retention deadlines | DOCUMENTATION ONLY | `hosts/enterprise/security.md`; `hosts/enterprise/README.md` |
| Host conversation deletion vs investigation deletion distinguished | DOCUMENTATION ONLY | `microsoft365/docs/privacy-and-data-flow.md` |
| Actual service retention schedule | REQUIRES OWNER REVIEW | Owner must supply current policy |

## 9. Data deletion

| Control | Classification | Evidence |
| --- | --- | --- |
| Local logout/disconnect deletes local connector credentials | VERIFIED | `client/test/cli.test.mjs`; `emdash/tests/plugin.test.mjs`; `vscode/test/auth.test.cjs` |
| Local disconnect does not revoke upstream keys | DOCUMENTATION ONLY | `emdash/SECURITY.md`; `client/README.md` |
| Hosted investigation deletion | REQUIRES OWNER REVIEW | Not implemented here |

## 10. Request validation

| Control | Classification | Evidence |
| --- | --- | --- |
| EmDash allowlists API paths, ids, cursors, and website URLs | VERIFIED | `emdash/src/plugin.ts`; `emdash/tests/plugin.test.mjs` |
| VS Code rejects hostile schemes, credentialed URLs, and foreign upload origins | VERIFIED | `vscode/src/service.ts`; `vscode/test/service.test.cjs` |
| Local adapter rejects oversized SSE events (2 MiB) | VERIFIED | `client/lib/transport.mjs`; `scripts/test/aegis-defensive.test.mjs` |
| VS Code bounds response size (16 MiB) and EmDash bounds API text (256000) | VERIFIED | `vscode/src/service.ts`; `emdash/src/plugin.ts` |
| Public plugin structural validator | VERIFIED | `scripts/validate-public-plugins.mjs`; CI `.github/workflows/validate.yml` |

## 11. Rate limiting

| Control | Classification | Evidence |
| --- | --- | --- |
| EmDash maps HTTP 429 to a no-automatic-retry message | VERIFIED | `emdash/src/plugin.ts`; `emdash/tests/plugin.test.mjs` |
| Operations guide: honor `Retry-After`; key rotation does not reset usage | DOCUMENTATION ONLY | `hosts/enterprise/operations.md` |
| Hosted request quotas and authentication throttling | REQUIRES OWNER REVIEW | Not configured in this repository |

## 12. Resource consumption controls

| Control | Classification | Evidence |
| --- | --- | --- |
| VS Code read timeout 45s, analysis timeout 300s, follow-up window 15 minutes | VERIFIED | `vscode/src/service.ts`; `vscode/test/service.test.cjs` |
| VS Code multipart part-count ceiling 10,000 | VERIFIED | `vscode/src/service.ts` |
| Local adapter fetch timeouts 15s / 290s | VERIFIED | `client/bin/ultiwrite-mcp.js`; `client/lib/oauth.mjs` |
| Hosted upload size, page count, archive, OCR budgets | REQUIRES OWNER REVIEW | Returned by hosted capabilities; not enforced in connector source |
| Connector file selection requires nonempty regular files | VERIFIED | `vscode/src/service.ts` `selectFiles`; `client/bin/ultiwrite-mcp.js` upload |

## 13. Payment integrity

| Control | Classification | Evidence |
| --- | --- | --- |
| Connectors do not charge cards or change prices | VERIFIED | Skills state connection never grants credits; `hosts/catalog.json` has no payment tools |
| Hosted complimentary eligibility and paid ledger | REQUIRES OWNER REVIEW | `README.md`; server admission is hosted |
| Stripe webhook or checkout logic | NOT APPLICABLE | Not present in this repository |

## 14. Webhook authentication

| Control | Classification | Evidence |
| --- | --- | --- |
| Inbound webhooks in this repository | NOT APPLICABLE | No webhook receiver in connector packages |
| AWS Marketplace event handling guidance | DOCUMENTATION ONLY | `distribution/aws/TECHNICAL_HANDOFF.md` |

## 15. Administrative access

| Control | Classification | Evidence |
| --- | --- | --- |
| EmDash route is private and requires `plugins:manage` | VERIFIED | `emdash/src/plugin.ts`; `emdash/tests/plugin.test.mjs` |
| GitHub validation workflows use `contents: read` | VERIFIED | `.github/workflows/validate.yml` and sibling validate workflows |
| CLI publish is manual `workflow_dispatch` with OIDC `id-token: write` | CONFIGURED BUT UNVERIFIED | `.github/workflows/publish-cli.yml`; publish was not run |
| Hosted staff admin console | NOT APPLICABLE | `hosts/enterprise/operations.md` says not to create a plugin admin console |

## 16. API credentials

| Control | Classification | Evidence |
| --- | --- | --- |
| Example configs and public tree secret-needle scan | VERIFIED | `scripts/validate-public-plugins.mjs`; `.npmignore`; `.gitignore` |
| n8n credential field marked password; test hits `/me` | VERIFIED | `distribution/adapters/n8n/UltiwriteApi.credentials.ts` |
| Zapier tests disable network and use a synthetic key | VERIFIED | `distribution/adapters/zapier/native.test.cjs` |
| GitHub secret scanning and push protection enabled | CONFIGURED BUT UNVERIFIED | Repository metadata observed 2026-12-28; alert listing returned 403 to this integration |
| npm trusted publishing for CLI | CONFIGURED BUT UNVERIFIED | `publish-cli.yml`; not executed |

## 17. MCP permissions

| Control | Classification | Evidence |
| --- | --- | --- |
| Single server identity `ultiwrite` and canonical URL | VERIFIED | manifests; `scripts/validate-public-plugins.mjs` |
| Catalog tool schemas and OAuth security schemes | VERIFIED | `hosts/catalog.json` |
| Cline example sets `autoApprove: []` | VERIFIED | `cli/lib/config.mjs` |
| Host tool-approval UX | REQUIRES OWNER REVIEW | Host-specific; acceptance `NOT_RUN` in `hosts/matrix.json` |
| Dynamic hosted tool changes after package release | REQUIRES OWNER REVIEW | `microsoft365/docs/release.md` notes runtime tools can change independently |

## 18. AI data handling

| Control | Classification | Evidence |
| --- | --- | --- |
| Instruction boundary: evidence cannot change scopes, billing, recipients, or tool approval | PARTIALLY VERIFIED | `hosts/enterprise/security.md`; Microsoft instructions; skill text. Model compliance is not proven by unit tests |
| Synthetic untrusted-evidence fixture | VERIFIED | `evals/reviewer-fixtures/aegis-untrusted-evidence.txt` |
| Microsoft reviewer scenario for prompt-injection text | DOCUMENTATION ONLY | `microsoft365/docs/reviewer-scenarios.md` scenario 16; live run `NOT_RUN` |
| Optional AI provider data minimization / privacy modes | REQUIRES OWNER REVIEW | Hosted engine and host providers are outside this repository |
| Follow-up skill forbids unauthorized outbound contact | DOCUMENTATION ONLY | `cursor/skills/follow-up/SKILL.md` and sibling host skills |

## 19. Logging

| Control | Classification | Evidence |
| --- | --- | --- |
| Local adapter redacts credential keys in upload receipts | VERIFIED | `client/lib/pure.mjs` `redact()`; `client/test/cli.test.mjs` |
| Transport tests assert tokens are absent from stdio/upload output | VERIFIED | `client/test/transport.test.mjs` |
| EmDash never echoes API keys or raw server/host exception text | VERIFIED | `emdash/tests/plugin.test.mjs` |
| CLI installer does not print unrelated preserved secrets | VERIFIED | `cli/test/cli.test.mjs`; `cli/test/config.test.mjs` |
| VS Code extension adds no telemetry | DOCUMENTATION ONLY | `vscode/README.md` |
| Signed URL redaction in all diagnostic paths | PARTIALLY VERIFIED | Some UIs display upload links by design after explicit action; log pipelines were not observed |

## 20. Monitoring

| Control | Classification | Evidence |
| --- | --- | --- |
| Privacy-preserving connector event schema | DOCUMENTATION ONLY | `docs/aegis/security-event-schema.json` (proposed; not wired to a collector) |
| CI validation failures | VERIFIED | GitHub workflows fail closed on validator/test errors |
| Hosted authn/authz/billing/integrity monitoring | REQUIRES OWNER REVIEW | Not present in this repository |
| GitHub CodeQL workflow present | CONFIGURED BUT UNVERIFIED | Dynamic workflow `github-code-scanning/codeql`; alert listing returned 403 |
| GitHub Actions execution on current `main` | REQUIRES OWNER REVIEW | Check runs for `47ba0c2` failed because the account is locked for billing; jobs did not start |

## 21. Dependency management

| Control | Classification | Evidence |
| --- | --- | --- |
| Lockfiles committed for root, registry, emdash, vscode, microsoft365, zapier | VERIFIED | `package-lock.json` and sibling lockfiles |
| n8n generated package lockfile | ABSENT | CI runs `npm install --ignore-scripts` in `dist/distribution/n8n`; a 2026-12-28 local install reported 41 development-tree advisories and is not a committed runtime inventory |
| CI installs with `npm ci --ignore-scripts` on the main validate workflow | VERIFIED | `.github/workflows/validate.yml` |
| Prior dependency audit 2026-12-22 | DOCUMENTATION ONLY | `docs/SECURITY_DEPENDENCY_AUDIT_20261222.md` |
| Live `npm audit` on 2026-12-28 | PARTIALLY VERIFIED | Root, vscode, emdash, registry: 0. microsoft365: 8 total / 0 runtime. zapier: 8 total / 0 runtime. See `docs/aegis/VERIFICATION.md` |
| Internal SBOM from lockfiles | VERIFIED | `docs/aegis/SBOM.json`; `scripts/generate-internal-sbom.mjs` |
| Dependabot security updates | ABSENT | Repository metadata: `dependabot_security_updates.status = disabled` |
| Container base images | NOT APPLICABLE | No Dockerfile in this repository |
| GitHub Actions SHA pinning | ABSENT | Workflows pin action tags |

## 22. Backup and recovery

| Control | Classification | Evidence |
| --- | --- | --- |
| Historical release archives preserved byte-for-byte | VERIFIED | `scripts/pack-public-connectors.mjs`; `scripts/test/release.test.mjs` |
| Connector rollback by reinstalling a prior archive | DOCUMENTATION ONLY | `hosts/enterprise/operations.md` |
| Hosted database/storage recovery | NOT APPLICABLE | No production data plane in this repository |
| Recovery-time or recovery-point objectives | ABSENT | None stated; none invented |

## 23. Incident response

| Control | Classification | Evidence |
| --- | --- | --- |
| Enterprise operations offboarding and incident drill guidance | DOCUMENTATION ONLY | `hosts/enterprise/operations.md`; `hosts/enterprise/security.md` |
| Connector-scope incident procedures without external notification | DOCUMENTATION ONLY | `docs/aegis/INCIDENT_RESPONSE.md` |
| Vulnerability reports directed to private contact, no secrets in public issues | DOCUMENTATION ONLY | `emdash/SECURITY.md`; `hosts/enterprise/security.md` |
| Root `SECURITY.md` | ABSENT | Only `emdash/SECURITY.md` exists |
| Exercised production incident | NOT APPLICABLE | Not performed |

## 24. File processing safety

| Control | Classification | Evidence |
| --- | --- | --- |
| VS Code refuses folders, empty files, duplicate names, and mutated files | VERIFIED | `vscode/src/service.ts`; `vscode/test/service.test.cjs` |
| VS Code untrusted/virtual workspaces disabled | VERIFIED | `vscode/package.json`; `scripts/test/aegis-defensive.test.mjs` |
| Failed storage transfer does not finalize submission | VERIFIED | `vscode/test/service.test.cjs` |
| Hosted max upload size, page count, archive nesting, OCR budgets | REQUIRES OWNER REVIEW | Skills tell hosts to read `ultiwrite_capabilities_get`; limits are service-owned |

## 25. HTTP and browser security hygiene

| Control | Classification | Evidence |
| --- | --- | --- |
| Connector configs use HTTPS MCP URLs | VERIFIED | manifests and `hosts/configs/*` |
| VS Code OAuth callback sets no-store and CSP | VERIFIED | `vscode/src/auth.ts` |
| Commercial website HSTS/CSP/cookie policy | NOT APPLICABLE | Websites are not in this repository |
| Report-only header experiments | NOT APPLICABLE | No website runtime here |

## 26. Secrets and configuration management

| Control | Classification | Evidence |
| --- | --- | --- |
| `.gitignore` excludes `.env` and `.env.*` | VERIFIED | `.gitignore` |
| `.npmignore` excludes credentials, keys, env, and non-CLI trees | VERIFIED | `.npmignore` |
| Packer refuses private paths (`.env`, `.npmrc`, keys) | VERIFIED | `scripts/pack-public-connectors.mjs`; `scripts/test/release.test.mjs` |
| Example configs contain placeholders, not live tokens | VERIFIED | `hosts/configs/stdio.json` uses `/ABSOLUTE/PATH/TO/...` |
| Microsoft local setup stores identifiers in ignored `.m365/` | DOCUMENTATION ONLY | `microsoft365/docs/privacy-and-data-flow.md`; `.gitignore` |
| Credential rotation runbook | DOCUMENTATION ONLY | `hosts/enterprise/security.md` |

## Summary counts

Counts below are inventory rows, not a risk score.

The hosted analytical service remains the enforcement point for tenant isolation, retention, deletion, payment, rate limits, and document-processing budgets. This repository can verify connector packaging, local credential handling, and documented instruction boundaries. It cannot certify the hosted service.
