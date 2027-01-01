# Tools and permissions

These names are the canonical Ultiwrite MCP connector contract (v0.16.0, 23 tools, 6 interactive MCP Apps UI workspaces). Sequence 1 did not obtain an authenticated Grok Bot `tools/list`. Do not treat this page as a fresh host inventory.

## High-level universal investigation tools (4)

| Tool | Permission | What the connector is allowed to say |
| --- | --- | --- |
| `ultiwrite_investigate` | `ultiwrite:read` and `ultiwrite:evidence` | One-call universal investigation from a subject name, plain-language question, seller narrative, multiple subjects, tabular records, or attached files. Supports `estimateOnly: true` for pre-spend quote and clarification without executing, and `privacyProfile: "private"` for zero external egress. |
| `ultiwrite_investigation_get` | `ultiwrite:read` | Progressive decision-ready view (`summary`, `brief`, `findings`, `full`) and zero-credit grounded finding explanations (`findingId` / `findingIndex`) for one authorized case or report. |
| `ultiwrite_investigation_continue` | `ultiwrite:read` and `ultiwrite:evidence` | Continue an authorized investigation with new evidence, resume paused work, explain a finding, or retrieve structured longitudinal change deltas (`action: "delta"`). |
| `ultiwrite_portfolio_investigate` | `ultiwrite:read` | Cross-subject portfolio intelligence from CSV or structured records: hidden shared counterparties, connected clusters, duplicate candidates, null-is-not-zero concentration, benign shared service-provider preservation, and prioritized drill-down targets. |

## Core workflow, account, and report tools (9)

| Tool | Permission | What the connector is allowed to say |
| --- | --- | --- |
| `ultiwrite_account_get` | `ultiwrite:read` | The account on the current grant. Do not accept an organization id or user id from the caller. |
| `ultiwrite_capabilities_get` | `ultiwrite:read` | Product fit, input limits, privacy profiles, account links, and current consolidated commercial terms returned by the service. Do not hardcode a price or entitlement. |
| `ultiwrite_evidence_submit` | `ultiwrite:read` and `ultiwrite:evidence` | Submit real files the host can attach, or return an `uploadLink` when it cannot. Repeat of the same submission must not start a second analysis. |
| `ultiwrite_cases_list` | `ultiwrite:read` | List cases and saved reports the signed-in account can already see. |
| `ultiwrite_case_status` | `ultiwrite:read` | Processing, action required, complete, or failed. Processing is not a finished report. |
| `ultiwrite_case_disposition_set` | `ultiwrite:read` and `ultiwrite:evidence` | Record an explicit customer-supplied disposition receipt without rewriting the assessment. |
| `ultiwrite_findings_get` | `ultiwrite:read` | Saved findings for exactly one non-null `caseId` or `reportId`. |
| `ultiwrite_coherence_get` | `ultiwrite:read` | Saved coherence record for exactly one non-null `caseId` or `reportId`. |
| `ultiwrite_report_export` | `ultiwrite:read` | Account report and sign-in links. Browser downloads use the same account. The MCP bearer does not fetch PDF, Excel, or ZIP bytes. |

## Specialist investigative & diligence tools (10)

| Tool | Permission | What the connector is allowed to say |
| --- | --- | --- |
| `ultiwrite_investigation_plan` | `ultiwrite:read` | Scope, price ($199 up to 5 files + $20/additional file capped at $699 for 30-1,000 files; full depth & optional Document Forensics included; follow-up searches $0), and verify feasibility for any investigation objective before spend. |
| `ultiwrite_diligence_products_list` | `ultiwrite:read` | List scoped transaction diligence products. |
| `ultiwrite_diligence_runs_list` | `ultiwrite:read` | List authorized transaction diligence runs. |
| `ultiwrite_diligence_run_get` | `ultiwrite:read` | Retrieve a single diligence run. |
| `ultiwrite_diligence_run_create` | `ultiwrite:read` and `ultiwrite:evidence` | Create an authorized transaction diligence run. |
| `ultiwrite_empirical_context_get` | `ultiwrite:read` | Zero-PII longitudinal merchant cohort quantiles and subject placement (subject to tenant data-rights boundaries). |
| `ultiwrite_ai_claim_audit` | `ultiwrite:read` | Independent audit of AI or vendor memo claims for synthetic consensus and primary-record conflicts. |
| `ultiwrite_institutional_deliverables_get` | `ultiwrite:read` | Digest-bound memoranda, discrepancy registers, and commercial-lines-only insurance supplements. |
| `ultiwrite_investigation_challenge` | `ultiwrite:read` | Adversarial self-challenge, contradiction root clustering, competing narratives, counterfactual removal, and recursive triggers. |
| `ultiwrite_counterparty_monitor_get` | `ultiwrite:read` | Tenant source monitors, cross-report entity change detection, and monthly behavioral trajectory with explicit abstentions. |

Interactive MCP Apps UI workspaces (`text/html;profile=mcp-app`): `ui://ultiwrite/investigation-workspace.html`, `ui://ultiwrite/empirical-explorer.html`, `ui://ultiwrite/claim-audit-viewer.html`, `ui://ultiwrite/deliverables-workspace.html`, `ui://ultiwrite/capabilities-intake.html`, `ui://ultiwrite/challenge-and-monitoring.html`.

The connector must refuse payment, wiring instructions, invented bank records, and edits to official source documents. It must not invent a tool.

## Account identity and host controls

`ultiwrite_account_get` returns the actual identity on the selected OAuth grant. Its OpenAI profile annotation can be used by compatible hosts; other MCP clients can still call the tool normally. A slot label such as `default` is not the verified account name. After switching accounts, verify the returned identity before accessing private reports or evidence.

Grok Bot controls its native account selector, tool switches, and approval settings. This dossier does not invent fields to force those controls on. Use the host's native connection/reconnection flow and Ultiwrite's **Use a different account** consent action where needed. Default workflow availability never grants scopes, purchases an analysis, or overrides a user's disabled feature.

Use every field required by the live schema. Submission handoff: `{files: [], caseId: null, handoffId: null, documentForensics: null, diligencePurpose: null, decisionQuestion: null, asOfUtc: null, merchantName: null}`. Continue a saved case with the exact `continuation.arguments` returned by the service or `ultiwrite_investigation_continue`. For direct attachment submissions, an explicit `diligencePurpose` can be `acquisition`, `financing`, `seller_readiness`, or `portfolio`. Use null when the decision perspective should be inferred. For reads, send one non-null selector, null for the other, and null for any unused required nullable paging field.
