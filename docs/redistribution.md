# Redistribution review

Source-specific review: 15 December 2026. Scope: the hypothesis definition wording, seven historical P01 annotation fields, nine hierarchy category labels/counts, and their presentation in the application and five retained screenshots. No blanket licence is granted by this document.

## Findings and limited reuse basis

[Stocker et al. (2022), *SKG4EOSC*, Table 3](https://doi.org/10.3897/rio.8.e83789) explicitly identifies Hi Knowledge as CC0 and describes its downloadable Excel data. Coauthors include Hi Knowledge contributors Tina Heger and Jonathan M. Jeschke. This is source-specific, project-authored published evidence for the factual data reuse; it is not inferred from public availability, FAIR language or the screening assignment.

The [historical citation/contributions page](https://v2020.hi-knowledge.org/citation-contribution/) credits Jeschke, J.M.; Enders, M.; Bagni, M.; Aumann, D.; Jeschke, P.; Zimmermann, M.; Heger, T. (2020), *Hi-Knowledge.org*, version 2.0, and the book contributors who collected the hypothesis data. The [current project description](https://www.hi-knowledge.org/about) links that historical version. Neither the inspected citation nor imprint page supplied a version-specific licence notice for the exact local workbook/screenshot files. The published CC0 description is therefore not presented as a verified licence embedded in those supplied assets, and they remain private.

[CC0's official terms](https://creativecommons.org/publicdomain/zero/1.0/) permit reuse of covered material, including modification and commercial use; they do not supply third-party permissions or imply endorsement. The paper's own CC BY 4.0 licence is distinct from its CC0 statement about Hi Knowledge data.

**Definition wording:** no explicit website-text licence was established. The public release instead uses the original candidate paraphrase: “Under biotic resistance, increasing biodiversity is expected to lower susceptibility to non-native invasion.” It is labeled candidate/AI-assisted and attributed to Hi Knowledge (2020), with the original source locator retained. The quotation is absent from public source/data/tests/build. The sole curated screenshot showing the old wording is excluded; the other five captures were checked and retained. The approved methodology is unchanged.

**Historical projection:** retain only the seven short factual classification/measurement labels for one P01 record, conventional category names and aggregate numerical counts, with source locators, historical-version cautions and original-expert provenance. This limited factual projection has a defensible reuse basis supported by the project-authored CC0 data statement; no workbook prose, abstracts, full rows, original layouts, logos, site code or source screenshots are reproduced. It is not an expert endorsement of candidate interpretations. No new or repeated bulk extraction is performed. The exact workbook, original definition and audits remain private. Counts and classifications remain unchanged.

**Assessment:** the website-wording issue is removed by paraphrase. The limited attributed factual projection is retained on the documented data-reuse basis above. No material unresolved rights issue has been identified for this narrowly defined public set. This assessment does not establish unrestricted permission to republish the supplied source assets or other website content.

## Public and excluded materials

| Material | Decision |
| --- | --- |
| Candidate application, schemas, paraphrases and documentation | Included as candidate/AI-assisted work. No outbound blanket software or data licence selected. |
| Normalized registry and extraction identifier crosswalk | Included: candidate paraphrases, reported numerical facts, bibliographic metadata, minimal historical factual projection and precise source references. |
| Curated application screenshots | Included; no publisher figures or original website/workbook reproductions. Five unreferenced pre-Overview captures removed in the publication-access release; the superseded quotation remains excluded. |
| Source PDFs, task PDF, original Excel, author code/data, source captures, private extracts/logs | Excluded. No licence is inferred from access or assignment instructions. |
| npm packages | Installed from the lockfile, not vendored. Original React, React DOM, Scheduler and Zod MIT notices remain under `licenses/`; see the third-party notices. |

Publication references: [Dzialowski](https://doi.org/10.1007/s10530-006-9030-8), [Fan](https://doi.org/10.1111/1365-2745.14439), [Tian](https://doi.org/10.1111/gcb.70905). No blanket open licence is asserted for these papers or their figures/data.

The scientific-data allowlist applies to the runtime registry payload; the exact public repository manifest separately identifies code, schemas, tests, crosswalk, notices, documentation and screenshots. Synthetic negative privacy-test paths do not identify actual local files.

**Publication status:** the limited reuse assessment above was approved for the original public release. Prior Phase 5 application `456f689` and README-only `3f88de3` remain preserved. The final publication-access release was explicitly approved and deployed at `8dbb21fe88763324c4bb0497ebed319aa2afeb14` by [successful workflow 50604308814](https://github.com/AniketMunde/EcoScope/actions/runs/50604308814), with anonymous verification on 20 December 2026. No original research PDFs were uploaded. The private workspace is never a publication root.

## Original-publication access decisions — 19 December 2026

The exact three supplied PDFs were inspected for identity, authors, DOI, issue/version, copyright and licence notices. All are typeset publisher versions of record. None contains an established Creative Commons or other grant permitting this project to redistribute that exact PDF. No original publication PDF is included in this repository or production output; no `public/publications/` files or PDF build-audit exceptions were added. Public availability, author hosting, author-held copyright, metadata software licences and the screening task are not treated as redistribution permission.

| Paper / supplied version | Rights evidence and classification | Application access |
| --- | --- | --- |
| P01: Dzialowski, Lennon & Smith; Biological Invasions 9, 257–267 (2007), 11-page publisher version; copyright Springer Science+Business Media B.V. 2006 | [Publisher record](https://link.springer.com/article/10.1007/s10530-006-9030-8) identifies subscription content and a permissions route. **Public external copy, rehosting permission unverified.** No explicit redistribution licence found in supplied copy. | [Author-hosted PDF](https://lennonlab.github.io/assets/publications/Dzialowski_etal_2007.pdf), HTTP 200 without authentication; exact SHA matches the extraction copy. [DOI fallback](https://doi.org/10.1007/s10530-006-9030-8). |
| P02: Fan et al.; Journal of Ecology 113, 81–93 (2025), 13-page publisher version; article copyright 2024 The Author(s), journal copyright 2024 British Ecological Society | Copyright ownership alone does not grant public copying. No exact-version redistribution licence established; Wiley's sharing terms apply. **Publisher-hosted access potentially requiring subscription; redistribution unresolved.** | [Publisher full text](https://besjournals.onlinelibrary.wiley.com/doi/full/10.1111/1365-2745.14439) and [DOI](https://doi.org/10.1111/1365-2745.14439). Anonymous requests returned 403; free full text was not verified. |
| P03: Tian et al.; Global Change Biology 32(5), e70905 (2026), 14-page publisher version; copyright 2026 John Wiley & Sons Ltd. | No exact-version redistribution licence established; Wiley's sharing terms apply. A PDF-producer software licence is not an article licence. **Publisher-hosted access potentially requiring subscription; redistribution unresolved.** | [Publisher PDF](https://onlinelibrary.wiley.com/doi/pdf/10.1111/gcb.70905) and [DOI](https://doi.org/10.1111/gcb.70905). Anonymous requests returned 403; free full text was not verified. |

Supplied-copy SHA-256 values (identity records, **not permission grants**):

- P01: `232d7d78d118cca3de7a990d1e80f3d0411b76e4f6aabc1712feea3c4eb34360`.
- P02: `ad4bd134a47c6d4a0af12b8b13cbd139c05b121783008f52ac5c1ff07766eb87`.
- P03: `0a9e0352c590627dc3ee13246f5da2003286303a3c56e57b4f53cc5e55274978`.

**Public filenames for original papers: none.** These copies remain private. No figure, source-page screenshot, third-party illustration or original dataset is reproduced by the access enhancement. Third-party exceptions are not assumed cleared; any later rehosting would require its own exact-version permission and attribution review.

### Authoritative conditions and link verification

[Wiley's Article Sharing Policy](https://authors.wiley.com/author-resources/Journal-Authors/Promotion/article-sharing-policy.html) distinguishes submitted/accepted manuscripts from final versions of record. It does not generally permit public posting of final articles without agreement or applicable Gold Open Access rights. [Wiley's Terms of Use](https://onlinelibrary.wiley.com/terms-of-use) distinguish personal/research use from wider distribution. No agreement or embedded OA grant was established for these supplied P02/P03 versions. A 403 can reflect platform controls rather than subscription status, so the interface says access *may* require a subscription and makes no guaranteed-free-access claim.

Publisher-deposited Crossref metadata for [P02](https://api.crossref.org/works/10.1111/1365-2745.14439) and [P03](https://api.crossref.org/works/10.1111/gcb.70905) identifies Wiley's terms-and-conditions URL for the version of record, not a Creative Commons grant. P03 additionally lists a text/data-mining licence; that is not treated as public PDF redistribution permission.

[Springer Nature's access guidance](https://support.springernature.com/en/support/solutions/articles/6000127545-online-access-to-my-published-article) describes institutional/pay-per-view access and hosted sharing links; it does not itself grant this project permission to rehost P01. Linking the author's existing PDF does not claim that its public availability authorizes further distribution.

The P01 author-hosted bytes matched the private extraction copy, so `#page=N` uses its verified one-based PDF index (for example PDF page 5 is printed page 261). The fragment is a viewer hint, not a cross-browser promise. No page fragment is added to P02/P03 because their accessible online PDF version/pagination could not be verified anonymously. Historical hypothesis/workbook sources retain their own references.

[Fan's Dryad record](https://datadryad.org/dataset/doi%3A10.5061/dryad.3j9kd51tz) returned 200 and identifies the matching title/authors. [Tian's Figshare record](https://doi.org/10.6084/m9.figshare.30000667) is corroborated by the [official article API](https://api.figshare.com/v2/articles/30000667), which returned 200 with the matching title and DOI; the landing-page request returned 202. The API supplied no populated licence field. These are supporting-material links only: their contents are not downloaded into the release, their licences do not license the papers, and no new reproduction of the authors' models is claimed.

**Remaining rights uncertainty:** permission to rehost each supplied publisher PDF is unverified. All three are excluded, so that uncertainty does not expose protected reproductions in the proposed public files or block a screening submission with correct links and precise source references. The approved Hi Knowledge factual-reuse assessment and third-party package notices remain intact.
