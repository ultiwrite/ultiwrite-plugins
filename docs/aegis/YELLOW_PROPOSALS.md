# YELLOW proposals — senior engineering review required

These items were **not** implemented. Several could affect legitimate customer behavior, authentication, authorization, dependency compatibility, or operations.

## Authentication and session handling

1. **Local adapter OAuth `state` comparison**  
   `client/bin/ultiwrite-mcp.js` compares callback `state` with ordinary string inequality. `vscode/src/auth.ts` uses `timingSafeEqual`. Consider aligning the local adapter after compatibility review. This is an authentication-path change.

2. **Local adapter callback response headers**  
   The VS Code loopback callback sets `Cache-Control: no-store` and a restrictive CSP. The local adapter callback currently returns plain text without those headers. Adding them is a client behavior change.

3. **Redirect URI exactness on the hosted authorization server**  
   Connector docs require exact redirect URIs and PKCE S256. Live enforcement is a hosted-service property and needs owner verification.

## Authorization and tenant isolation

4. **Hosted account isolation**  
   Skills instruct hosts to verify `ultiwrite_account_get` and not to accept caller-supplied organization ids. Actual cross-account denial must be verified on the hosted service with two controlled accounts. Do not redesign isolation from this repository.

5. **EmDash shared administrator connection**  
   `emdash/SECURITY.md` states that authorized EmDash administrators share one API key. A per-editor OAuth model would be an authorization architecture change.

## Logging and redaction

6. **Broaden `client/lib/pure.mjs` `redact()`**  
   Current redaction covers access-token, refresh-token, generic token, authorization, OAuth client credential, and binding-token keys. It does not rewrite signed upload URLs or arbitrary string values. Expanding redaction can hide fields a CLI user currently sees in an upload receipt. Review before changing customer-facing stdout.

## Abuse resilience and HTTP policy

7. **Hosted rate limits, WAF, and quotas**  
   This repository documents 429 handling and `Retry-After` guidance. It does not configure production limits. Any limit change is an operational decision.

8. **Security headers on commercial websites and MCP hosts**  
   HTTPS, HSTS, CSP, cookie flags, and CORS for `dwsoffshorepartners.com` and `mcp.dwsoffshorepartners.com` are outside this repository. Do not impose blanket header changes from connector packaging.

## Supply chain

9. **Dependabot security updates are disabled** on `ultiwrite/ultiwrite-plugins` (`security_and_analysis.dependabot_security_updates.status = disabled` as observed 2026-12-28). Enabling them is a repository-settings change.

10. **GitHub Actions pinned to tags, not commit SHAs**  
    Workflows use `actions/checkout@v6` / `@v4` and `actions/setup-node@v6` / `@v4`. SHA pinning is a supply-chain hardening change.

11. **Remaining upstream dev-only advisories**  
    `docs/SECURITY_DEPENDENCY_AUDIT_20261222.md` recorded 10 remaining developer-CLI advisories with 0 runtime exposure. A 2026-12-28 `npm audit` observed microsoft365 8 total / 0 runtime and zapier 8 total / 0 runtime. Clearing them currently requires upstream releases or breaking downgrades. Do not run `npm audit fix --force`.

12. **Publish workflow repository guard**  
    `.github/workflows/publish-cli.yml` publishes only when `github.repository == 'dennis430/ultiwrite-plugins'`. The public repository is `ultiwrite/ultiwrite-plugins`. Confirm the intended publish remote before any release. Do not change the guard in this assignment.

## Monitoring

13. **No connector-native security telemetry**  
    VS Code README states the extension adds no telemetry. A monitoring integration would be a new operational dependency and needs owner approval.

14. **GitHub Actions jobs on `main` did not start**  
    Check-run annotations on `47ba0c2` state: "The job was not started because your account is locked due to a billing issue." Restoring Actions billing is an owner/account change. This assignment incurred $0 spend and did not modify billing.

## Data processing

15. **Host model/provider retention**  
    Returned tool results enter the selected host's processing environment. Changing what hosts receive would affect customer functionality and needs product review.
