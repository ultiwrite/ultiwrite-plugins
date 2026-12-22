# Ultiwrite plugins

Ultiwrite is an asymmetric diligence engine: ordinary commercial documents open a wider investigation across financial, identity, integrity, operational and external-context evidence. Publisher: DWS Offshore Fund. This repository contains thin public connectors and workflow guidance; the analytical service is hosted separately.

## Install from your terminal

Run the installer with Node.js 22 or later and Git:

```sh
npx --yes github:ultiwrite/ultiwrite-plugins#main install cursor
```

Use `claude-code`, `vscode`, or `codex` in place of `cursor`. Add `--dry-run` to review changes, then complete OAuth in your client. The [CLI guide](cli/README.md) covers Cline and Windsurf, hosted-app setup, removal and publishing. `@ultiwrite/cli` is currently distributed through GitHub source.

## Connector packages

| Directory | Version | Contents |
| --- | --- | --- |
| `chatgpt/` | 0.12.0 | Existing ChatGPT/Codex identity and six workflows, including typed case disposition |
| `claude/` | 0.12.0 | Existing Claude identity, connection recovery and six workflows |
| `cursor/` | 0.12.0 | Existing Cursor identity and six discoverable workflows |
| `grokbot/` | 0.9.0 | Separate Grok Bot submission dossier; distinct from Grok Build |
| `client/` | 0.8.0 | Optional local OAuth/stdio adapter; npm publication outstanding |
| `hosts/` | 0.13.0 | 55-surface compatibility matrix, 16 config examples, enterprise adoption/operations guides, directory review packets, hosted-client guide, API example and generated public tool catalog |

Release 0.12.0 adds guidance for selecting a diligence purpose on direct evidence submissions and retrieving saved questionnaire answers with an editable download when entitled. The packages use the existing production MCP service. Provider listings and authenticated host acceptance have separate review.

## Connect

Preferred endpoint: **https://mcp.dwsoffshorepartners.com/mcp**. The historical apex `/api/integrations/ultiwrite/mcp` route remains valid for existing connections and audiences.

Sign in through Ultiwrite’s existing account flow, then approve the specific host’s scoped OAuth grant. The host account and customer account are separate. Verify `ultiwrite_account_get` after connecting, reconnecting or switching accounts. Read `ultiwrite_capabilities_get` for current capabilities, account limits, paid credits and complimentary availability. Evidence consent and server usage accounting still govern analysis.

The first eligible complimentary investigation remains available once per account, with no card required. Canonical account eligibility and the existing server ledger govern complimentary and purchased usage.

[Installation and host-specific configurations](hosts/README.md) · [Hosted SaaS clients](hosts/hosted-clients.md) · [Per-surface status](hosts/matrix.json) · [Canonical public tool catalog](hosts/catalog.json). Unknown host behavior and external approvals remain explicit; a model name alone is not an MCP host.

[Enterprise adoption and operations](hosts/enterprise/README.md) · [Directory submission packets](hosts/submissions/README.md) · [EmDash setup](hosts/emdash.md)

## Request a transaction diligence brief

Buying a business and deciding how much of the seller’s earnings to rely on? Request a written brief that compares the seller’s financial records with operating evidence and external sources. The brief identifies which claims the evidence supports, where records disagree and what to request before setting a price.

For example, if the seller reports recurring revenue, ask which receipts can be tied to repeat customers and which depend on a one-time payment. Missing evidence stays visible in the brief.

A contained file starts at **US$2,500**. A full deal file starts at **US$8,500**. We confirm scope and total price before payment. Half is due to start and the balance is due on delivery.

[Request scope and pricing](https://dwsoffshorepartners.com/contact?brief=Additional+Analysis&utm_source=github&utm_medium=readme&utm_campaign=transaction_brief). Mention **Connector brief**, the decision you face, your deadline and the types of records available. Keep names of deal parties, account numbers and confidential documents out of the form.

## Downloads

Download the versioned connector packages below. The host adapter bundle is `release/ultiwrite-host-adapters-0.13.0.zip`. The optional local adapter is `release/ultiwrite-mcp-0.8.0.tgz`.

<!-- CURRENT_DOWNLOADS_START -->
| Archive | SHA-256 |
| --- | --- |
| [`ultiwrite-chatgpt-plugin-0.13.0.zip`](https://raw.githubusercontent.com/ultiwrite/ultiwrite-plugins/main/release/ultiwrite-chatgpt-plugin-0.13.0.zip) | `03fce812d5fa911e083b219980f0c650506d0e9751d07822da7ea652631c3e76` |
| [`ultiwrite-cursor-plugin-0.13.0.zip`](https://raw.githubusercontent.com/ultiwrite/ultiwrite-plugins/main/release/ultiwrite-cursor-plugin-0.13.0.zip) | `5942ca1b77c0d6ccffb5cf9f5a5fdd479134bc146812dd883cc849a1ecf8f76a` |
| [`Ultiwrite_Claude_Plugin_v0.13.0.zip`](https://raw.githubusercontent.com/ultiwrite/ultiwrite-plugins/main/release/Ultiwrite_Claude_Plugin_v0.13.0.zip) | `2cec8732266f1870e7b7f2b1ba6db0a9fdba51a92c27fb3d6b484b305470f4b6` |
<!-- CURRENT_DOWNLOADS_END -->

`release/INVENTORY.json`, `release/SHA256SUMS.txt` and `RELEASE_MANIFEST.json` record the hashes for these public repository packages. Website packages have their own [checksum inventory](https://dwsoffshorepartners.com/downloads/ultiwrite-current-plugins.json).

## Microsoft connector review

The [Microsoft distribution guide](DISTRIBUTION.md) covers the VS Code 0.1.1 review candidate, GitHub Copilot, Microsoft 365 tenant validation, and MCP Registry preparation. The guide records package checks and host publication requirements.

## Distribution preparation

The [channel preparation guide](distribution/README.md) covers automation adapters, directory listings and their release requirements.

## Preparation

```sh
node scripts/validate-public-plugins.mjs
node scripts/pack-public-connectors.mjs
node scripts/pack-public-connectors.mjs --check
```

These structural and archive checks are not authenticated host acceptance. The original discovery prompt suite remains in `evals/`. It does not establish that a model selected the plugin.

Canonical editable sources are maintained in the private application packaging directories. Keep them synchronized before export. The MIT license applies to original connector files; the hosted investigative service is not included. Public positioning is maintained in [POSITIONING.md](POSITIONING.md).
