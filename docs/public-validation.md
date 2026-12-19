# Validation scope

The candidate accepted Phase 4 and its development baseline on 14 December 2026: **244 passed, zero failed or skipped** (15 protected-source, 112 scientific, 16 component and 101 browser tests). Eight curated comparison scenarios passed. Existing accessibility checks reported zero violations in their tested states; this is not accessibility certification or a substitute for manual evaluation.

The accepted knowledge-base SHA-256 is `aba6a0e87bf899d48ad5c54aa26b0b70dd9f4c1abe689790c62fd6c7e9c34eb6`.

The approved release initially retained 107 scientific and 16 component tests. Phase 5 adds five source/provenance/navigation scientific checks, three Overview component checks and one final comparison-label check: the candidate suite now contains 112 scientific and 20 component tests, plus 20 targeted production-browser cases. The final presentation refinement reran 17 relevant scientific tests, all 20 component tests and all 20 browser cases, with zero failures/skips. Five scientific checks requiring private workbook cells, earlier extraction fixtures or historical audit fingerprints are omitted from this distribution. Original-source and earlier browser campaigns remain in the private development archive. A historical assertion forbidding deployment configuration is removed from the public harness. The public rights adjustment replaces only the hypothesis definition wording/origin with an attributed candidate paraphrase, with corresponding schema and display-field changes. Reported numerical facts, expert annotations, historical counts and comparison rules are unchanged. The screenshot containing the superseded quotation is excluded; five existing captures remain.

Run `npm test` and `npm run test:components` from this repository. `npm run check` adds production build, knowledge validation, TypeScript checking and the existing static-output boundary audit. Generated test/validation reports are written under ignored `audit/phase4/`; no private input is needed.

The initial reduced-scope release preparation reused the accepted 244-test result. It compiled the portable tests, built the production application, validated the registry and static boundary, and performed a small production smoke journey. That historical checkpoint did not claim a fresh execution of the full baseline or portable suites, new benchmarks, manual screen-reader certification or hosted-site verification. Phase 5's later executed checks are reported separately below and in the linked validation notes.

Public release knowledge-base SHA-256 after this wording-only adjustment: `e7d76c33a103f627ba409b6955e3ddf379b9df8be0e00b92c0018441a1af8343`. Targeted rights-related tests and a focused production check are run separately; the accepted 244-test baseline is not claimed as a fresh public-suite execution.

Rights checkpoint verification: seven targeted schema/provenance/paraphrase tests passed (zero failures/skips). The staged production rebuild and existing static-output audit passed. The full portable suite and 244-test development baseline were not rerun.

See [Phase 5 validation](phase5-validation.md) for actually executed checks, the isolated branch, performance findings and manual-review limits. The approved methodology and scientific registry remain unchanged.
