# Phase 5 evaluator experience and validation

Historical Phase 5 validation record, 19 December 2026. **Phase 5 was published and deployed** at `456f6896553ff61e36b26e085c6707a5fbda3335`, followed by README-only `3f88de3`. [Workflow 50509909476](https://github.com/AniketMunde/EcoScope/actions/runs/50509909476) succeeded. The Publication Library revision was subsequently approved and deployed at `8dbb21fe88763324c4bb0497ebed319aa2afeb14` on 20 December 2026; see [current validation](public-validation.md). The scientific comparison engine, registry, schemas and approved one-page methodology remain preserved.

## Presentation architecture

`#/overview` is the default entry. Existing `#/observe`, `#/compare`, `#/context` and `#/sources` links preserve scientific selections. The brand, primary navigation and footer provide a return to Overview. Every featured finding has an exact source action and an appropriate detailed-workspace action. Scientific data and numeric facts are looked up from the existing registry, not duplicated in display constants.

The Overview explains the ecological question, purposive study selection, four findings, candidate/AI-assisted synthesis, a concrete H–O–C–E example, the candidate's pipeline and scientific limitations. Publication titles/DOIs, historical expert versus candidate annotations and unverified values remain distinguishable. The optional seven-step trail has forward navigation, exit and in-session resume; it is not mandatory. A two-to-three-minute reading time is a design target, not a measured human result.

Focused source review reopened Dzialowski's establishment methods/results (PDF pages 3–5 and Figure 4), Fan Table 2 (PDF page 6, printed 86), and Tian Figure 3c (PDF/printed page 6). The new narrative preserves the accepted counts, coefficients and unknown estimates. There was no new scientific extraction or correction to the accepted data. Experimental tanks are aggregate symbols, not identified observations. Coefficients from different responses do not share an effect axis. Conceptual differences, contextual interactions and observational/causal limits remain explicit.

## Executed checks

| Check | Result/scope |
| --- | --- |
| Before presentation changes | 107 portable scientific + 16 component tests passed; registry/type/build/static checks passed. |
| Revised scientific suite | 112 passed; includes five meaningful story/provenance/navigation checks. |
| Original Phase 5 component run | 19 passed; includes three Overview behavior/source checks. |
| Production browser journeys | 20 passed, zero failed/skipped; Chrome, desktop 1440×1000 and mobile 375×812 emulation. |
| Accessibility | Four Overview axe scans (light/dark × two viewports), zero violations in tested states; keyboard entry, focus visibility, source close/focus return, matrix keyboard reachability, numeric slider alternative, reduced motion, 320px reflow and 200% root text scaling exercised. |
| Source/core protection | Registry, scientific contracts/rules and methodology hash checked against the approved release. Original PDFs/workbook/private audits remain outside the candidate repository. |

The 244-test development baseline is historical accepted evidence, not a claim that those 244 tests were rerun in Phase 5. The public suite excludes protected-source and historical audit checks. Automated/agent-operated journeys are not independent human usability studies or accessibility certification.

### Final presentation refinement

The approved attributed hypothesis paraphrase is visible without expansion. Answer-oriented finding headings retain study-specific scope and limitations. Fan's two outcome associations are explained before registry-derived coefficients, with direction-only arrows in separate panels. A qualitative nutrient schematic follows the publication's explicit negative-to-positive description (results, PDF page 6/printed 86; Figure 4b, PDF page 9/printed 89). It has no numerical axes, fitted predictions, observed nutrient values, effect magnitudes or intervention forecast. The advanced Context Lens is preserved. Friendly annotation, verification, sample-size and prediction-assessment labels leave original classification codes and source-check text available in expandable details; the underlying expert classifications are unchanged.

Targeted refinement verification passed **17 scientific, 20 component and 20 production-browser tests**, zero failed/skipped. The scientific subset covers narrative provenance and existing advanced-context safeguards; the earlier full 112-test scientific result remains historical Phase 5 evidence. Registry validation, type checking, production build and final static boundary audit passed. The browser build hashes stayed unchanged throughout the run. At 375×812 the question, central insight and primary action fit within the initial viewport; 320px reflow, 200% root text scaling and four light/dark axe scans passed. Six affected screenshots were refreshed and visually inspected; unchanged captures were retained. No dependency installation, full scientific re-audit or new performance campaign was repeated. Existing manual browser/device limitations below still apply.

A clean export of tracked public source passed lockfile installation (`npm ci --ignore-scripts --no-audit --no-fund`), `npm run check` and the 20-case production browser suite without original research materials. Registry validation, type checking, production build and static-output boundary checks passed. The browser runner recorded unchanged production asset hashes throughout the final run. An initial clean browser run exposed a screenshot locator that expected an SVG rather than the Atlas HTML workspace; correcting that test locator yielded 20 passed, zero failed/skipped. No application or scientific expectation was changed to accommodate that test failure.

## Performance investigation

Thirty fresh-context cold/same-context-repeat samples, three per condition: approved baseline local Observe/Compare, candidate local Overview/Compare, and unchanged public Observe. Cache cleared and disabled for cold loads; repeat enables cache, but local responses remain `no-store`. Chrome 158, Node 24, unthrottled loopback/public HTTPS, 1440×1000. Timing includes document/asset loading, heading and scientific-content readiness, fonts and two animation frames. These measurements precede the final minor wording and reading-guide placement refinements; raw evidence records the measured build hashes, rather than treating those samples as timings of the final byte-identical build.

| Build/view | Cold median readiness | Repeat median | n each |
| --- | ---: | ---: | ---: |
| Approved local Observe | 174.5 ms | 80.1 ms | 3 |
| Approved local Compare | 458.3 ms | 426.3 ms | 3 |
| Candidate local Overview | 185.9 ms | 107.5 ms | 3 |
| Candidate local Compare | 469.1 ms | 396.5 ms | 3 |
| Unchanged public Observe | 378.6 ms | 110.2 ms | 3 |

Historical Phase 4's first recorded slow sample reached HTTP `requestStart` at 15,140 ms and completed document load around 15,207 ms. That delay preceded application JavaScript loading. It was not reproduced here; local pre-request medians were 0.4–1.0 ms. Browser launch was about 240 ms. The precise historical host/browser/network cause cannot be assigned from the old artifact. No material application bottleneck or causal speedup is established by these small samples. Different entry content is not a matched optimization comparison; DOM/load timings are execution/rendering proxies, not isolated JavaScript CPU profiling. No field-user or mobile-device performance claim is made.

## Review limits and candidate checklist

Firefox and WebKit matching binaries were unavailable; no browser downloads were attempted. Chrome viewport emulation and CSS text scaling do not establish physical-device behavior, native browser zoom, screen-reader support or cross-engine certification. Those remain manual checks.

Candidate review (without instruction from the developer):

1. Open the production preview and explain the question and why all three studies were chosen.
2. Read the four findings; distinguish outcome, concept and context changes in your own words.
3. Open one exact source, verify page/table/row and return to the finding.
4. Open a comparison, the Atlas, a laboratory and the integrity inspector; return to Overview.
5. Identify which scientific observations belong to the authors and which curation/software contributions belong to the candidate project.
6. Use keyboard only, native 200% browser zoom, and a real mobile device/screen reader if available. Record confusion, clipping or focus loss rather than assuming success.

At Phase 5 publication the README used six screenshots. Eleven Phase 5 captures cover the requested Overview, findings, synthesis, pipeline, comparison, Atlas, laboratory, exact source, mobile exploration and dark theme. They show application content only; original source pages are not redistributed. The published methodology remains byte-for-byte unchanged.

**Historical recommendation: GO; Phase 5 publication was subsequently approved and completed.** The manual browser/device limitations above remain unverified. The publication-access revision was separately approved, published and anonymously verified on 20 December 2026. No submission email has been sent.
