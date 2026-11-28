# Install Ultiwrite in self-hosted n8n

Ultiwrite connects approved n8n workflows to the same service that investigates commercial documents and saves the resulting evidence-backed assessment. The package uses the Ultiwrite Partner API. Store the approved API key in n8n’s **Ultiwrite API** credential.

## Build and install

From the plugin repository, use Node.js 22 or later to build the community node.

```sh
node scripts/build-distribution.mjs
cd dist/distribution/n8n
npm install --ignore-scripts
npm run lint
npm run build
npm pack
```

Copy the resulting `n8n-nodes-ultiwrite-*.tgz` to the machine that runs n8n. As the n8n service user, install the archive under the instance’s persistent user directory. The default is `~/.n8n`.

```sh
mkdir -p ~/.n8n/nodes
cd ~/.n8n/nodes
npm install --ignore-scripts /path/to/n8n-nodes-ultiwrite-0.1.2.tgz
```

Restart n8n and add an **Ultiwrite** node. In queue mode, install the same archive on the main instance and on every worker that executes the workflow. Marketplace installation is a separate publication step.

## Run an investigation workflow

1. Run **Account → Get** to confirm the approved Ultiwrite account before sending evidence or retrieving results.
2. Run **Investigation → Create Secure Upload Link** when an authorized user needs to upload evidence. Share the short-lived link only with that person. After submission, use the case ID and **Investigation → Get Case** to follow processing.
3. For a manual or scheduled check of released reports, run **Report → List Releases Page**. Carry `nextCursor` into **Release Cursor**, including when the current `events` array is empty. Keep **Released Since** identical across pages. Bound the pages and frequency to your account’s API allowance. Each event includes `reportId` and `id`, which you can use to deduplicate repeat polls.
4. Pass the returned `reportId` to **Report → Get Decision Brief** for the released assessment’s summary and unresolved questions. **Report → Get Report Delivery Options** returns entitled delivery metadata for the same report. Browser links require a matching Ultiwrite sign-in.

Restrict workflow execution logs because report IDs, briefs and secure upload links may contain or lead to sensitive information. Validate account isolation, the file handoff and the report workflow on the actual n8n host before seeking public listing approval.
