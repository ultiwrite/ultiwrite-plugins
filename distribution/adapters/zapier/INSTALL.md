# Zapier developer setup

From the public repository root, run `node scripts/build-distribution.mjs`. Open `dist/distribution/zapier` and use Node.js 22:

```sh
npm ci --ignore-scripts
npm test
npm run build:local
```

The test uses the Zapier runtime with an intercepted Partner API. The build produces `build/build.zip` from a separate production-only installation. With authorized Zapier access, run `npm run build` to include its server checks. Link the existing integration before pushing a private version. The package contains no Zapier app ID or credentials.

## Connect and use

1. Connect with a dashboard API key from an API-approved Ultiwrite account. Use the same connection throughout your Zap. Store the key in the connection field.
2. Use **List Investigations** to discover a case and map its ID into **Get Investigation Status**. Map **Next Cursor** to the next list action to read another page. An empty cursor ends the list.
3. When the case has a released report, use **Get Saved Decision Brief**, **Get Saved Findings Page**, or **Get Report Delivery Options**. The export’s website links open in the same account’s signed-in browser.
4. To read another findings page, map **Continuation** into **Previous Page Continuation** on the next action. Use the same case and page size. The continuation carries all collection offsets bound by the server. When reading more than one page, append a collection only when its offset advanced. An empty continuation ends collection pagination. Review report completeness independently. Restart from the first page if the snapshot changes or the token expires.
5. To collect evidence, use **Create Secure Evidence Upload Link** after authorizing the request. Share the single-use link only with the intended recipient. Resume from the case’s saved status after upload.

Restrict Zap history and access to findings, signed links, and continuation values. The adapter avoids logging HTTP bodies and tokens. Zapier can still retain action inputs and outputs. Each action uses the account’s API request allowance. Use bounded follow-up steps and check the saved case before retrying a write.

The package supplies only explicit actions. Complete `HOST_TEST.md` with a live approved test account before seeking directory review.
