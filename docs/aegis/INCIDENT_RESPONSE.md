# Connector-scope incident response

This runbook covers the public plugin repository and local connector packages. It does not replace hosted-service incident command. Do not send email, chat alerts, or other external notifications from this procedure. Preserve the existing outbound-email hold.

Use sanitized request ids, UTC timestamps, host/version, opaque account ids, and error codes. Never paste bearer values, signed upload URLs, customer documents, or full findings into tickets or this repository.

## Suspected account compromise

1. Tell the customer to disconnect the affected host and revoke the upstream grant or API key from the Ultiwrite dashboard.
2. Remove local adapter profiles under the affected machine account.
3. Verify the old credential is refused with a harmless read. Do not display the credential.
4. Reconnect only through native OAuth and re-check `ultiwrite_account_get`.

## Suspected customer data exposure

1. Stop copying the suspected material.
2. Identify whether the exposure is a public git commit, CI log, host transcript, signed URL, or support artifact.
3. If a secret or signed URL was committed, treat it as compromised and follow credential rotation with the service owner. Do not rotate credentials from this repository.
4. Record the public commit SHA and file path. Do not rewrite published git history from this assignment.

## Compromised integration credentials

1. Identify the credential class: native OAuth grant, local adapter profile, Partner API key, EmDash stored key, or CI publish identity.
2. Revoke at the issuer. Local deletion alone does not revoke an upstream key (`emdash/SECURITY.md`).
3. Confirm refusal, then issue a replacement through the existing owner process.

## Third-party provider incidents

Hosts, npm, GitHub, Microsoft, Zapier, n8n, and EmDash have independent status and credential stores. Record the provider, time window, and whether Ultiwrite credentials were present in that environment. Do not broaden scopes to restore a broken host.

## Suspicious automated activity

Honor hosted 429/`Retry-After` responses. Do not raise or lower production rate limits from this repository. Collect sanitized status codes and request ids only.

## Service disruption

Keep the last accepted connector archive and source revision. Roll back by reinstalling that package. Reverting a connector does not undo a submitted investigation.

## Document processing incidents

If an upload handoff fails, recover the saved `handoffId`/`caseId` before creating another package. Do not resubmit the same evidence automatically.

## Evidence to preserve

- Source revision and archive SHA-256
- Host and version
- UTC time
- Opaque account id
- Case or handoff id
- Sanitized HTTP status

## Out of scope

Production database recovery, WAF changes, credential rotation, customer notification, and forensic imaging of hosted systems require the service owner.
