# Public CV delivery

The header, mobile menu, footer and profile actions open one dialog managed by `CVProvider`. The published edition is an English, one-page PDF. The interface language never selects a different document. The loading screen can be cancelled. The eight-second timeout covers the request and validation.

## File identities

`src/content/cvEditions.ts` records each edition’s byte length, SHA-256 and download name. For the hosted edition, the configured URL must return HTTP 200, an application/pdf response and the reviewed bytes. Changing the URL alone cannot authorize a different edition. The empty repository PDF, generated Markdown and editor state are excluded.

Gor approved `Gor_Papyan_CV_compact_en.pdf` during M1.6 for the current M0.4 hosted edition. The approved compact SHA-256 is `0ed93925f1e9ab88e2b068a6f89c37397949a10cb1e2cc0abbe4e23a2be8a797`. The default build offers that file only after the hosted request fails. The browser generates and verifies it only when the visitor explicitly chooses it. The approval covers this pair of files. Updating either manifest entry with a different digest disables the offer until a new review.

The optional `VITE_CV_COMPACT_SHA256` setting can restrict this decision further. An empty or different value withholds the alternative and leaves Retry, Cancel and Contact. A matching setting cannot authorize a new edition. The value is a public build parameter.

## Review and release

1. Check both artifacts independently. Open each page, verify text and links, and record byte length, language, page count, SHA-256 and revision. The compact generator fixes PDF creation metadata and file ID for reproducibility. Update its edition metadata when the content changes.
2. Keep the alternative disabled if it is incomplete, stale or awaiting separate release approval. When a new hosted version is prepared, recheck both editions, update the manifest and any changed language or page-count labels, and refresh the independent test fixtures. Keep the previous approved file and digest for rollback.
3. Record a new approval in `compactApproved` only after Gor has reviewed the specific files. Run the opt-in tests against the new pair in an isolated environment before deployment.
4. Publication is separate. Verify the signed-out hosted response, cache propagation and browser downloads against the expected edition hashes.

## Local verification

Use synthetic service configuration and installed Playwright browsers. Run these commands with the default configuration. To verify the withheld state, repeat with `VITE_CV_COMPACT_SHA256=disabled` in both the build and test processes.

```sh
npm run build
PW_PREVIEW=1 PW_BROWSER=chromium npm run test:ui -- tests/cv-download.spec.ts
PW_PREVIEW=1 PW_BROWSER=webkit npm run test:ui -- tests/cv-download.spec.ts
```

The fixtures never fetch the public URL. The current hosted and compact files differ only in PDF metadata, so the test fixture reconstructs the signed-out snapshot locally and compares it to the independent M0.4 digest before use. That fixture is specific to this edition. A download event confirms the browser received the request. It cannot confirm where a visitor saved the file or whether they opened it.
