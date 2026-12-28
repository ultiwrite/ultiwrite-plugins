# Project AEGIS — ultiwrite-plugins defensive assurance

Assignment: `UW-AEGIS-DEFENSIVE-SECURITY-I`  
Repository: `ultiwrite/ultiwrite-plugins`  
Mode: conservative, defense-only, non-destructive  
Scope: this public connector repository only

This directory is an internal engineering record. It is not a certification, penetration-test report, customer trust-center page, or authorization to deploy.

## What this repository is

`ultiwrite-plugins` ships thin public connectors, host configuration examples, workflow skills, an optional local OAuth/stdio adapter, and distribution preparation. The analytical engine, customer documents, account isolation enforcement, billing, and production infrastructure live in separately hosted services.

Connector documentation cannot prove hosted-service effectiveness. Where a control is enforced only by the hosted MCP, Partner API, identity provider, or cloud platform, this inventory marks it `REQUIRES OWNER REVIEW` or `NOT APPLICABLE` rather than inferring operational success.

## Contents

| File | Purpose |
| --- | --- |
| [CONTROL_INVENTORY.md](CONTROL_INVENTORY.md) | Evidence-backed defensive control inventory |
| [YELLOW_PROPOSALS.md](YELLOW_PROPOSALS.md) | Changes that need senior engineering review |
| [INCIDENT_RESPONSE.md](INCIDENT_RESPONSE.md) | Connector-scope incident procedures; no external notification |
| [VERIFICATION.md](VERIFICATION.md) | Commands, results, and rollback |
| [SBOM.json](SBOM.json) | Internal lockfile-derived software bill of materials |
| [security-event-schema.json](security-event-schema.json) | Privacy-preserving event schema |

## Claims policy

Use concrete statements: the protection, the data or operation, how it is enforced, how it was verified, and the scope of that verification.

Do not describe this repository as certified, independently penetration-tested, or able to prevent every attack. Package validation is not authenticated host acceptance.

## Change authority used here

GREEN work in this record: defensive regression tests, synthetic fixtures, security documentation, evidence collection, internal inventories, isolated test configuration.

YELLOW items are documented only. RED actions were not performed.
