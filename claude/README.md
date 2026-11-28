# Ultiwrite for Claude

Ultiwrite Asymmetric Diligence, published by DWS Offshore Fund. Version 0.12.0 source candidate; source preparation does not publish, deploy or update a directory listing.

Ultiwrite examines the documents behind a commercial opportunity: an operating business, a merchant application, a residual or ISO book, a portfolio, a property, a financing or a counterparty. It classifies every file, runs every applicable analysis (document integrity, independent verification, identity and entity coherence, processing economics, portfolio relationships, cross-document contradictions, provenance and confidence) and saves one reconciled report. This plugin connects Claude to that same engine and teaches Claude how to use it. Claude does not produce the findings; Ultiwrite does.

## What is included

- `.mcp.json`: the Ultiwrite remote MCP server, `https://mcp.dwsoffshorepartners.com/mcp` (Streamable HTTP, OAuth).
- `skills/ultiwrite`: what Ultiwrite is, which tool to use, permissions and boundaries.
- `skills/connect-account`: connect, reconnect, recover a dismissed sign-in window and verify or switch the connected account.
- `skills/submit-evidence`: submit authorized files through the signed upload link and follow the case.
- `skills/read-report`: read, page and explain a saved report, its Decision Brief and downloads.
- `skills/follow-up`: turn unresolved findings into a specific evidence request list.
- `skills/case-disposition`: record the user's typed case disposition with an immutable audit receipt.

No commands, hooks, agents, executables or local servers are included. Nothing runs on your machine.

## Workflow controls and defaults

All six skills are independently discoverable and include human-readable display metadata. Their `policy.allow_implicit_invocation` is true for hosts that consume OpenAI skill metadata. Claude's manifest also sets `defaultEnabled: true`, the supported default for a newly installed plugin; an existing user choice to disable it takes precedence.

Use Claude's own skill, connector and permission controls. A disabled workflow must not be invoked through another skill. Default availability does not grant OAuth scopes, start an investigation, select a paid add-on or authorize a charge. Ultiwrite's consent screen and account permissions remain the authority for service access.

## Requirements

An Ultiwrite account, which you can create during sign-in or at https://dwsoffshorepartners.com. `ultiwrite_capabilities_get` returns current offers, account links and input limits. Signing in to the website alone does not connect Claude; complete the OAuth flow from Claude's Connect control.

## Install

- claude.ai, Claude Desktop and Cowork: add Ultiwrite from the Claude directory once it is listed, or upload the controlled 0.12.0 candidate archive from Plugins > Add > Upload plugin (Customize > Plugins on the older interface). The public repository remains on 0.10.0 until a separately authorized release.
- Claude Code: add the marketplace with `/plugin marketplace add ultiwrite/ultiwrite-plugins`, then run `/plugin install ultiwrite@ultiwrite`. For one session, clone this repository and run `claude --plugin-dir ./claude`, or extract the ZIP and pass the extracted directory containing `.claude-plugin/plugin.json`. `--plugin-dir` takes a directory, not a ZIP file.
- Connector only, without the skills: add a custom connector with URL `https://mcp.dwsoffshorepartners.com/mcp`, or run `claude mcp add --transport http ultiwrite https://mcp.dwsoffshorepartners.com/mcp`.

Ask "Connect Ultiwrite and confirm which account is connected." Claude calls the protected `ultiwrite_account_get` tool, which triggers its native Connect prompt when authorization is needed. Capability information describes the service; the account check verifies the connected identity. Approve `ultiwrite:read` to read cases and reports and `ultiwrite:evidence` when you want to submit evidence or record an explicit case disposition. No API key or password is ever entered in chat or stored in this plugin.

## Connect again or use a different account

Closing the first sign-in popup does not require reinstalling the plugin:

1. Ask "Reconnect Ultiwrite; I closed the sign-in window." Claude checks the account and uses the native authorization prompt when needed.
2. You can also open **Plugins > Ultiwrite > Connectors**, select the Ultiwrite connector and choose **Connect** or its available reconnect action. On the older interface, use **Customize > Connectors > Ultiwrite > Connect**. If the connector has not been added yet, add it from the plugin's Connectors tab first. In Claude Code, use **`/mcp` > Ultiwrite > Authenticate**.
3. Complete sign-in or sign-up in the browser window and approve the requested access. Return to Claude; it checks `ultiwrite_account_get` to confirm the account actually connected.

To switch identities, use Claude's account-switching control if available, or disconnect this Ultiwrite connector and connect it again. On the Ultiwrite consent screen, choose **Use a different account**, sign in to the intended account and approve access. Claude confirms the new identity before continuing. The plugin does not disconnect a valid account unless you ask to switch or replace it.

Claude owns its connection controls and decides whether it offers simultaneous accounts. This plugin supports a fresh authorization and account verification; it does not promise a Gmail-style **Connect another account** row on every host. A connection check never submits evidence or starts an analysis.

## Example prompts

- "Connect Ultiwrite and confirm which account is connected."
- "The sign-in window closed. Reconnect Ultiwrite."
- "Switch Ultiwrite to a different account, then confirm the identity."
- "What can Ultiwrite do with a seller's residual schedules?"
- "I have a merchant application and three processing statements. Run Ultiwrite diligence on them."
- "Show my Ultiwrite cases and summarize the highest-severity findings in the latest report."
- "What evidence should I request from the seller to resolve the open questions in that report?"
- "Give me the download links for that report."

## How evidence is submitted

When Claude cannot forward compatible original file objects, `ultiwrite_evidence_submit` returns a signed upload link bound to your account. Use the expiry and instructions returned by the service. You upload the files in your browser; the case then appears in `ultiwrite_cases_list` and analysis runs on Ultiwrite's servers. The link result can be marked `attachment_not_transferred`; that is the expected handoff, not a failure, and no analysis is used until files are uploaded.

When Claude can forward the actual file object, use `role: "customer_requirement_set"` only for user-identified customer criteria, contracts, mandates or evidence standards. The role preserves supplied standing without making file text binding authority or independently verified fact. The browser handoff is evidence-only. Saved requirement applicability is separate from satisfaction. A typed case disposition requires the user's explicit choice and does not rewrite the assessment, close the workflow or establish an observed outcome.

## Privacy

The plugin itself collects nothing and contains no telemetry. When you use it, Claude sends tool requests to Ultiwrite at `mcp.dwsoffshorepartners.com` and `dwsoffshorepartners.com`: your OAuth access token, case and report ids, and paging cursors. Files you upload through the signed link go directly from your browser to Ultiwrite. Ultiwrite stores submitted evidence and saved reports in your organization's account and returns report content to Claude only for accounts you are authorized to read. No data is sent to any other destination by this plugin. Data collection, use, storage, sharing and retention are governed by the Ultiwrite privacy policy: https://dwsoffshorepartners.com/privacy. Questions: https://dwsoffshorepartners.com/contact.

## Troubleshooting

- Sign-in window closed: use the persistent connection path above or ask Claude to reconnect. Reinstalling is unnecessary.
- "Permission missing": complete Claude's reauthorization prompt for the requested operation. Reading needs `ultiwrite:read`; evidence submission needs `ultiwrite:evidence`. Use the connector's reconnect controls if no prompt is available.
- "Reconnect" or expired connection: ask Claude to check the account and complete the native Connect prompt. Verify the account afterward; website sign-in alone does not restore Claude's grant.
- Upload link expired: request a fresh upload handoff and use the new returned link. Do not retry an already stored investigation as a new submission.
- Case still processing: ask Claude to check the case status later. Status reads do not advance processing; Claude continues a case only with the `caseId` the server returned.
- PDF, Excel or ZIP will not download in chat: open the report link in a browser signed in to the same Ultiwrite account.

## Links

Website https://dwsoffshorepartners.com · Docs https://dwsoffshorepartners.com/docs/mcp · Privacy https://dwsoffshorepartners.com/privacy · Terms https://dwsoffshorepartners.com/terms · Support https://dwsoffshorepartners.com/contact

The MIT license in `LICENSE` covers this plugin's files. The Ultiwrite service is proprietary and governed by its terms.

## Universal MCP preparation

Sign in through Ultiwrite’s existing account flow and approve the connected host’s scoped OAuth access. Connection does not grant usage. Discover current account limits, paid credits and complimentary availability with `ultiwrite_capabilities_get`; its `accountStatus` is informational and server admission rechecks eligibility. The first eligible complimentary investigation remains available once per account, with no card required. Existing paid entitlements and saved reports remain available under the same account controls.

Host configurations, the canonical public tool catalog and per-surface limitations are prepared in the root `hosts/` directory. Live host acceptance was skipped at the owner’s request; package preparation is not publication or deployment.
