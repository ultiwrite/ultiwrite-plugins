# Google Antigravity Marketplace Submission Packet — Ultiwrite v0.13.0

Partner intake form: https://forms.gle/2EX5RFYPoJe1UgxR9

## Exact form field values

| Form field | Value |
| --- | --- |
| Company Name | `DWS Offshore Fund` |
| Company Primary Website (Domain) | `https://dwsoffshorepartners.com` |
| Primary Contact Name | `Nick` (confirm legal contact name before submitting) |
| Primary Contact Email | `nick@ultiwrite.co` |
| Public-facing support email or helpdesk URL | `https://dwsoffshorepartners.com/contact` (`nick@ultiwrite.co`) |
| Plugin Description | `Ultiwrite connects Antigravity to an OAuth 2.1 investigative intelligence MCP server with 16 tools, 5 inline MCP Apps UI workspaces, 6 workflow prompts, zero-PII longitudinal merchant cohort benchmarks, raw binary PDF forensics, evidence genealogy, independent AI-claim auditing, and digest-bound institutional deliverables (commercial-lines-only insurance supplements; personal lines hard-blocked).` |
| Documentation URL | `https://dwsoffshorepartners.com/docs/mcp` |
| Plugin Commitments checkbox | **Must be checked and submitted by authorized founder/representative.** |

## Pre-publish technical verification

- Schema: `https://antigravity.google/schemas/v1/plugin.json` (`additionalProperties: false`) — validated cleanly.
- Plugin name: `ultiwrite` (lowercase kebab-case).
- Bundled logo: `assets/logo.png` (opaque square PNG, SHA-256 `cc0a3c229347e47a154a00c9e6dfa774c0e1f07ee9fc063935af5bc4897f4b18`).
- OAuth callbacks allowlisted on `mcp.dwsoffshorepartners.com`:
  - `https://antigravity.google/oauth-callback` (App, CLI, IDE)
  - `https://antigravity.google.com/oauth/callback` (Remote Agents)
- Zero default-on unscoped egress, zero local customization overrides, zero silent binary installs or auto-approvals.
- Direct install command: `agy plugin install https://github.com/ultiwrite/ultiwrite-plugins`
- Local CLI gate (run in a workstation with `agy` installed): `agy plugin validate --strict ./antigravity`
