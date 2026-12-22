# Dependency Security Audit & Safe Remediation — 2026-12-22

**Assignment**: `UW-20261221-PLUGIN-ECOSYSTEM-CONVERGENCE-II`  
**Repository**: `ultiwrite/ultiwrite-plugins` (v0.14.0 branch)  
**Scope**: All 6 package lockfiles (`/`, `/registry`, `/emdash`, `/vscode`, `/microsoft365`, `/distribution/adapters/zapier`).  
**Policy**: Zero forced downgrades (`npm audit fix --force` NOT used); zero modifications to historical `<= 0.13.0` release archives.

## Summary Matrix (Before vs After)

| Package Directory | Before Total | Before Runtime (`--omit=dev`) | After Total | After Runtime (`--omit=dev`) | Status |
| --- | ---: | ---: | ---: | ---: | --- |
| `/` (root CLI) | 0 | 0 | 0 | 0 | Clean |
| `/registry` | 0 | 0 | 0 | 0 | Clean |
| `/emdash` | 0 | 0 | 0 | 0 | Clean |
| `/vscode` | 4 (3 mod, 1 high) | 0 | **0** | **0** | Fully remediated |
| `/microsoft365` | 17 (12 mod, 4 high, 1 crit) | 0 | **2** (2 high) | **0** | Runtime clean; 2 upstream dev-only remain |
| `/distribution/adapters/zapier` | 45 (3 low, 31 mod, 11 high) | 2 (2 mod) | **8** (2 low, 4 mod, 2 high) | **0** | Runtime clean; 8 upstream dev-only remain |
| **Total** | **66** | **2** | **10** | **0** | **-84.8% total, -100% runtime, -100% critical** |

*(Note: GitHub previously reported 67 alerts reflecting advisory-database snapshot timing against the same lockfiles; live `npm audit --json` on 2026-12-22 observed 66 before remediation and 10 after remediation, with 0 production/runtime exposure across all 6 packages.)*

## Remediations Applied

### 1. `vscode/` (4 → 0 total, 0 runtime)
- Upgraded devDependency `@vscode/vsce`: `4.1.0` → `4.1.1`.
- Added semver-compatible `overrides`: `minimatch@11.0.21`, `parse5@8.1.1`, `semver@7.8.6`.
- Verification: `npm test` and `npm run package` PASS; `npm audit --json` reports **0 vulnerabilities**.

### 2. `microsoft365/` (17 → 2 total, 0 runtime, 1 critical eliminated)
- Upgraded devDependency `@microsoft/m365agentstoolkit-cli`: `1.1.18` → `1.1.19`.
- Added `overrides`: `@hono/node-server@2.1.13`, `cross-spawn@8.0.0`, `css-what@8.1.0`, `fast-xml-parser@5.12.1`, `glob@15.0.9`, `minimatch@11.0.21`, `node-forge@1.4.5`, `semver@7.8.6`, `tar@8.1.12`, `terser@5.51.4`.
- Verification: `npm run check` (10/10 tests + schema validation against official Microsoft schemas) and `npm run build` PASS.
- Production reachability: **0 runtime dependencies** (`--omit=dev` = 0 vulnerabilities). The M365 kit packages only JSON manifests and static assets.

### 3. `distribution/adapters/zapier/` (45 → 8 total, 2 → 0 runtime)
- Upgraded runtime `dependencies`: `zapier-platform-core`: `19.3.0` → `19.4.0`.
- Upgraded devDependencies: `zapier-platform-cli`: `19.3.0` → `19.4.0`.
- Updated `overrides`: `cross-spawn@8.0.0`, `diff@9.0.0`, `minimatch@11.0.21`, `semver@7.8.6`, `simple-git@4.0.2`, `tar@8.1.12`.
- Verification: Staged clean build with `npm ci --ignore-scripts`, `npm test` (4/4 PASS), `npm run build:local` (`validate:local` + production-only `npm ci --omit=dev` packing `build/build.zip` & `build/source.zip`) PASS.
- Production reachability: `npm audit --omit=dev --json` reports **0 vulnerabilities**. `build-runtime.mjs` explicitly runs `npm ci --omit=dev`, stripping `zapier-platform-cli` and all dev-only advisories from shipped Zapier bundles.

## Remaining Upstream Dev-Only Advisories (10 total, 0 runtime)

These advisories are strictly inside upstream developer CLI dependency trees (`devDependencies`), never shipped in runtime artifacts, and cannot be cleared via `npm audit fix` without forcing breaking major downgrades (`@microsoft/m365agentstoolkit-cli@1.1.11` or `zapier-platform-cli@19.2.1`):

### `microsoft365/` (2 high, dev-only)
- `@azure/msal-node` (high, transitive `5.0.0-beta.0 - 7.0.2`) — pinned by `@microsoft/m365agentstoolkit-cli@1.1.19`.
- `@microsoft/m365agentstoolkit-cli` (high, direct) — flags itself due to transitive `@azure/msal-node`.

### `distribution/adapters/zapier/` (2 low, 4 moderate, 2 high, dev-only)
- `zapier-platform-cli` (high, direct) — flags itself due to transitive CLI dependencies below.
- `tmp` (high, transitive `<=0.2.6`), `archiver` (moderate, `7.0.0 - 7.0.1`), `archiver-utils` (moderate), `zip-stream` (moderate, `6.0.0 - 6.0.1`), `glob` (moderate, `9.0.0 - 13.0.6`), `inquirer` (low), `external-editor` (low).

## Follow-Up Trigger
Re-evaluate when Microsoft publishes `@microsoft/m365agentstoolkit-cli` bundling `@azure/msal-node >= 7.0.3` and Zapier publishes `zapier-platform-cli` updating `tmp`/`archiver`/`glob`/`inquirer`.
