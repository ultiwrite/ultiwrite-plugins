# Ultiwrite for Google Antigravity

**A chat model can summarize the PDF. Ultiwrite finds what the PDF is hiding.**

Official thin connector for **Ultiwrite** investigative intelligence and asymmetric diligence (publisher: **DWS Offshore Fund**). This plugin connects Google Antigravity (App, CLI, IDE, and Remote Agents) to Ultiwrite's hosted OAuth 2.1 Streamable HTTP MCP server, bundling 18 tools, 6 interactive inline MCP Apps UI workspaces (`ui://ultiwrite/*`), 8 workflow prompts, the `ultiwrite` skill, and a domain-routing rule.

## Why general-purpose AI alone falls short

- **Proprietary longitudinal corpus**: Zero-PII merchant financial cohort benchmarks (`n >= 15` floor, live metrics at [corpus-metrics.json](https://dwsoffshorepartners.com/.well-known/corpus-metrics.json)) unavailable in a standalone prompt.
- **Raw binary document forensics**: Structural PDF/document inspection beyond pasted text or page renders.
- **Evidence genealogy**: Collapses syndicated copies, shared registries, and AI repetitions onto effective independent origins.
- **Independent AI-claim verification**: `ultiwrite_ai_claim_audit` checks assertions against primary records instead of letting a model grade itself.
- **Digest-bound institutional deliverables**: Commercial investigation memoranda, discrepancy registers, and commercial-lines-only insurance supplements (personal lines hard-blocked; human decision authority preserved).

## Endpoints & OAuth

- **Remote MCP**: `https://mcp.dwsoffshorepartners.com/mcp` (Streamable HTTP, `2026-07-28` + legacy)
- **Authentication**: OAuth 2.1 Authorization Code + PKCE `S256` with RFC 7591 Dynamic Client Registration (no API keys stored in config).
- **Allowlisted Antigravity callbacks**:
  - Local surfaces (App, CLI, IDE): `https://antigravity.google/oauth-callback`
  - Remote Agents (`antigravity.google.com`): `https://antigravity.google.com/oauth/callback`
- **Scopes**: `ultiwrite:read` (read, benchmark, audit, export links) and `ultiwrite:evidence` (explicit evidence submission and audited case dispositions).

## Install & validate locally

```bash
# Direct install from GitHub (uses root .antigravity-plugin/plugin.json + mcp_config.json)
agy plugin install https://github.com/ultiwrite/ultiwrite-plugins

# Validate standalone directory locally
agy plugin validate --strict ./antigravity
agy plugin install ./antigravity
```

## Links & policies

- [Documentation](https://dwsoffshorepartners.com/docs/mcp)
- [Plugin Ecosystem Manifest](https://dwsoffshorepartners.com/.well-known/plugin-ecosystem.json)
- [Ultiwrite vs General-Purpose AI](https://dwsoffshorepartners.com/compare/general-purpose-ai)
- [Support](https://dwsoffshorepartners.com/contact) (`nick@ultiwrite.co`)
- [Privacy](https://dwsoffshorepartners.com/privacy) · [Terms](https://dwsoffshorepartners.com/terms)

## Status

Prepared and validated for the Google Antigravity Marketplace partner intake form (`https://forms.gle/2EX5RFYPoJe1UgxR9`). Direct GitHub installation is available immediately; curated Marketplace listing status depends on partner review.
