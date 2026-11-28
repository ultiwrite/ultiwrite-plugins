# Read saved findings in Make

Generate the components from the repository root with `node scripts/build-distribution.mjs`. Open `dist/distribution/make` and follow `IMPORT.md` to connect the existing custom app. For each of the three actions below, copy its parameters, communication and interface components. Use an API-approved Ultiwrite account and one saved API key connection for all steps.

1. Run **Get Case** with an existing Case ID. Add a filter that requires `workflowStatus` equal to `complete` and a nonempty `linkedReportId`.
2. Run **Get Findings Page** with that Case ID and a page size of 1–12. Read the response state. A `saved_report` response contains one saved page. Review scope and completeness in the full response.
3. If a collection has a next cursor, pass the same Case ID and page size to **Get Next Findings Page**. Map `report.snapshot` and the top-level `pageToken` from the previous response. Fill all eight offsets using the matching next cursor, or retain the previous bound offset when its next value is empty. Substitute zero only when the current bound offset is also absent.

| Next input | Use first | Otherwise retain |
| --- | --- | --- |
| cursor | report.nextCursor | report.pageBinding.findingsOffset |
| sectionCursor | report.nextSectionCursor | report.pageBinding.sectionOffset |
| evidenceCursor | report.nextEvidenceCursor | report.pageBinding.evidenceOffset |
| limitationCursor | report.nextLimitationCursor | report.pageBinding.limitationOffset |
| chronologyCursor | report.nextChronologyCursor | report.pageBinding.chronologyOffset |
| actionCursor | report.nextActionCursor | report.pageBinding.actionOffset |
| metricCursor | report.nextMetricCursor | report.pageBinding.metricOffset |
| extensionCursor | report.nextExtensionCursor | report.pageBinding.extensionOffset |

Use explicit page steps with a request budget. Stop when all next cursors are empty. Append a collection only when its offset advances. If the API returns `stale_snapshot`, reopen the first page and keep the old results separate. An `unbound_page` state requires checking the connection, case, token and all eight offsets.

Each read uses the API request allowance. Restrict scenario history and access to report contents and continuation values. The components configure HTTP log sanitation, and Make account-level retention still applies. Complete the native scenario with synthetic evidence in an authorized account before directory review.
